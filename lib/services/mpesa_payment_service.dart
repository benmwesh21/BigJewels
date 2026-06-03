import 'package:supabase_flutter/supabase_flutter.dart';

class MpesaPaymentService {
  final SupabaseClient _supabase = Supabase.instance.client;

  /// Invokes the Supabase Edge Function to initiate an STK Push payment.
  /// Returns a Map containing 'checkoutRequestId' if successful.
  Future<Map<String, dynamic>> initiateStkPush({
    required String phone,
    required double amount,
  }) async {
    try {
      final response = await _supabase.functions.invoke(
        'mpesa-stk-push',
        body: {
          'phone': phone,
          'amount': amount,
        },
      );

      final responseBody = response.data;
      if (responseBody is Map<String, dynamic>) {
        if (responseBody.containsKey('error')) {
          throw Exception(responseBody['error']);
        }
        return responseBody;
      }
      throw Exception('Invalid response format from server');
    } catch (e) {
      throw Exception('Failed to initiate M-Pesa payment: $e');
    }
  }

  /// Exposes a real-time stream of the specific transaction matching the [checkoutRequestId].
  /// This allows the UI to react instantly when the status transitions from PENDING to SUCCESS/FAILED.
  Stream<Map<String, dynamic>?> getTransactionStatusStream(String checkoutRequestId) {
    final userId = _supabase.auth.currentUser?.id;
    if (userId == null) {
      return Stream.value(null);
    }

    return _supabase
        .from('transactions')
        .stream(primaryKey: ['id'])
        .eq('user_id', userId)
        .map((list) {
          final match = list.where((tx) => tx['checkout_request_id'] == checkoutRequestId);
          return match.isEmpty ? null : match.first;
        });
  }
}
