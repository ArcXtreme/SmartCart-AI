package com.example.ecomapp.dto;

import com.example.ecomapp.model.OrderStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
        Long id,
        String customerName,
        String email,
        String phone,
        String shippingAddress,
        BigDecimal total,
        Instant createdAt,
        OrderStatus status,
        String paymentStatus,
        String razorpayPaymentId,
        String razorpayOrderId,
        List<OrderItemResponse> items
) {
}
