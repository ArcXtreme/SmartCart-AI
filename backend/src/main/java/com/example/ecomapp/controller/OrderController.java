package com.example.ecomapp.controller;

import com.example.ecomapp.dto.CreateOrderRequest;
import com.example.ecomapp.dto.OrderResponse;
import com.example.ecomapp.service.OrderService;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse create(@Valid @RequestBody CreateOrderRequest request) {
        return orderService.create(request);
    }

    @GetMapping("/{id}")
    public OrderResponse get(@PathVariable Long id) {
        return orderService.get(id);
    }

    @GetMapping
    public List<OrderResponse> byEmail(
            @RequestParam(required = false) String email,
            Principal principal
    ) {
        if (email != null && !email.isBlank()) {
            return orderService.findByEmail(email);
        }
        if (principal != null) {
            return orderService.findByEmail(principal.getName());
        }
        throw new com.example.ecomapp.exception.BadRequestException("Email parameter is required when not logged in");
    }

    @GetMapping("/all")
    public List<OrderResponse> allOrders() {
        return orderService.listAll();
    }

    @PostMapping("/{id}/confirm-payment")
    public OrderResponse confirmPayment(
            @PathVariable Long id,
            @RequestParam String paymentId,
            @RequestParam String orderIdRef
    ) {
        return orderService.confirmPayment(id, paymentId, orderIdRef);
    }
}
