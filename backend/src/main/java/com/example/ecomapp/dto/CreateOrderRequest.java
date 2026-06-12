package com.example.ecomapp.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import java.util.List;

public record CreateOrderRequest(
        @NotBlank String customerName,
        @Email @NotBlank String email,
        @Pattern(regexp = "^[0-9+() -]{7,20}$", message = "phone must be a valid contact number") String phone,
        @NotBlank String shippingAddress,
        @NotEmpty List<@Valid CartItemRequest> items
) {
}
