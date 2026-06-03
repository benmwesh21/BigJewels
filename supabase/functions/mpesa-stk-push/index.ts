import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS Preflight request
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // 1. Get Supabase client configs from env
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Supabase environment variables are missing.");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // 2. Validate request authentication
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing Authorization header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized user session" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 3. Parse request payload
    const { phone, amount } = await req.json();
    if (!phone || !amount) {
      return new Response(JSON.stringify({ error: "Phone and Amount are required fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Standardize phone number format (must be 254...)
    let formattedPhone = phone.trim().replace(/[\s\+\-]/g, "");
    if (formattedPhone.startsWith("0")) {
      formattedPhone = "254" + formattedPhone.substring(1);
    } else if (formattedPhone.startsWith("7") || formattedPhone.startsWith("1")) {
      formattedPhone = "254" + formattedPhone;
    }

    if (!formattedPhone.startsWith("254") || formattedPhone.length !== 12) {
      return new Response(JSON.stringify({ error: "Invalid Kenyan phone number format. Must be like 0712345678 or 254712345678" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 4. Safaricom credentials & configs
    const mpesaConsumerKey = Deno.env.get("MPESA_CONSUMER_KEY") ?? "";
    const mpesaConsumerSecret = Deno.env.get("MPESA_CONSUMER_SECRET") ?? "";
    const mpesaPasskey = Deno.env.get("MPESA_PASSKEY") ?? "bfb3c8e1f81d9847126274158a9793926f31505208776b5a0ad6e2550b784a38"; // Sandbox default passkey
    const mpesaShortcode = Deno.env.get("MPESA_SHORTCODE") ?? "174379"; // Sandbox default shortcode

    if (!mpesaConsumerKey || !mpesaConsumerSecret) {
      throw new Error("M-Pesa Consumer Key/Secret environment variables are not configured.");
    }

    // 5. Generate OAuth Access Token
    const credentials = btoa(`${mpesaConsumerKey}:${mpesaConsumerSecret}`);
    const tokenResponse = await fetch(
      "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      {
        method: "GET",
        headers: {
          Authorization: `Basic ${credentials}`,
        },
      }
    );

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      throw new Error(`Failed to generate M-Pesa access token: ${errorText}`);
    }

    const { access_token } = await tokenResponse.json();

    // 6. Prepare STK Push details
    // Timestamp in YYYYMMDDHHMMSS (East Africa Time is UTC+3)
    const now = new Date();
    const eastAfricaTime = new Date(now.getTime() + (3 * 60 * 60 * 1000));
    const timestamp = eastAfricaTime.toISOString()
      .replace(/[^0-9]/g, "")
      .slice(0, 14);

    const mpesaPassword = btoa(`${mpesaShortcode}${mpesaPasskey}${timestamp}`);
    const callbackUrl = `${supabaseUrl}/functions/v1/mpesa-callback`;

    const stkPayload = {
      BusinessShortCode: parseInt(mpesaShortcode),
      Password: mpesaPassword,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: Math.round(amount),
      PartyA: parseInt(formattedPhone),
      PartyB: parseInt(mpesaShortcode),
      PhoneNumber: parseInt(formattedPhone),
      CallBackURL: callbackUrl,
      AccountReference: "BigJewels",
      TransactionDesc: "Luxury Jewelry Purchase",
    };

    // 7. Dispatch STK Push Request
    const stkResponse = await fetch(
      "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(stkPayload),
      }
    );

    const stkResult = await stkResponse.json();

    if (!stkResponse.ok || stkResult.ResponseCode !== "0") {
      return new Response(
        JSON.stringify({
          error: stkResult.errorMessage || stkResult.ResponseDescription || "Safaricom STK Push failed",
          details: stkResult,
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // 8. Insert PENDING transaction into Database
    const { error: dbError } = await supabase
      .from("transactions")
      .insert({
        user_id: user.id,
        amount: amount,
        phone_number: formattedPhone,
        checkout_request_id: stkResult.CheckoutRequestID,
        merchant_request_id: stkResult.MerchantRequestID,
        status: "PENDING",
      });

    if (dbError) {
      throw new Error(`Failed to insert pending transaction into database: ${dbError.message}`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        checkoutRequestId: stkResult.CheckoutRequestID,
        merchantRequestId: stkResult.MerchantRequestID,
        message: stkResult.CustomerMessage || "STK Push triggered successfully",
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
