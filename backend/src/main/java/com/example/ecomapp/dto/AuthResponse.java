package com.example.ecomapp.dto;

public record AuthResponse(
        String token,
        String role,
        String name,
        String email
) {}
