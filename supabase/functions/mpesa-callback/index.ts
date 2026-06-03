import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";

serve(async (req) => {
  // Webhooks are standard POST requests called by Safaricom
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Supabase environment variables are missing.");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Parse payload
    const body = await req.json();
    console.log("Received M-Pesa Callback Payload:", JSON.stringify(body));

    const stkCallback = body.Body?.stkCallback;
    if (!stkCallback) {
      return new Response(JSON.stringify({ error: "Invalid callback structure" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const checkoutRequestId = stkCallback.CheckoutRequestID;
    const resultCode = stkCallback.ResultCode;
    const resultDesc = stkCallback.ResultDesc;

    let transactionStatus = "FAILED";
    let mpesaReceiptNumber = null;

    if (resultCode === 0) {
      transactionStatus = "SUCCESS";
      const metadataItems = stkCallback.CallbackMetadata?.Item ?? [];
      const receiptItem = metadataItems.find((item: any) => item.Name === "MpesaReceiptNumber");
      if (receiptItem) {
        mpesaReceiptNumber = receiptItem.Value;
      }
    }

    console.log(`Updating transaction ${checkoutRequestId}: Status=${transactionStatus}, Receipt=${mpesaReceiptNumber}`);

    // Update transaction in database
    const { error: dbError } = await supabase
      .from("transactions")
      .update({
        status: transactionStatus,
        mpesa_receipt_number: mpesaReceiptNumber,
        updated_at: new Date().toISOString(),
      })
      .eq("checkout_request_id", checkoutRequestId);

    if (dbError) {
      console.error("Database update error:", dbError.message);
      throw new Error(`Failed to update transaction status: ${dbError.message}`);
    }

    // Safaricom expects a success acknowledgment response back
    const acknowledgment = {
      ResponseCode: "0",
      ResponseDesc: "success",
    };

    return new Response(JSON.stringify(acknowledgment), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Callback Error handler:", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
