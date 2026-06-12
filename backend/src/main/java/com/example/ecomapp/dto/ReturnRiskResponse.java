package com.example.ecomapp.dto;

import java.util.List;

public record ReturnRiskResponse(
        String riskLevel,
        List<String> reasons
) {}
