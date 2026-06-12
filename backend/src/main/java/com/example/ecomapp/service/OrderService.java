package com.example.ecomapp.service;

import com.example.ecomapp.dto.CartItemRequest;
import com.example.ecomapp.dto.CreateOrderRequest;
import com.example.ecomapp.dto.OrderItemResponse;
import com.example.ecomapp.dto.OrderResponse;
import com.example.ecomapp.exception.BadRequestException;
import com.example.ecomapp.exception.ResourceNotFoundException;
import com.example.ecomapp.model.AppUser;
import com.example.ecomapp.model.CustomerOrder;
import com.example.ecomapp.model.OrderItem;
import com.example.ecomapp.model.OrderStatus;
import com.example.ecomapp.model.Product;
import com.example.ecomapp.repository.OrderRepository;
import com.example.ecomapp.repository.ProductRepository;
import com.example.ecomapp.repository.UserRepository;
import jakarta.transaction.Transactional;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class OrderService {
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository, UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public OrderResponse create(CreateOrderRequest request) {
        Map<Long, Integer> requestedQuantities = request.items().stream()
                .collect(Collectors.toMap(CartItemRequest::productId, CartItemRequest::quantity, Integer::sum));

        CustomerOrder order = new CustomerOrder();
        order.setCustomerName(request.customerName());
        order.setEmail(request.email());
        order.setPhone(request.phone());
        order.setShippingAddress(request.shippingAddress());
        order.setCreatedAt(Instant.now());
        order.setStatus(OrderStatus.PLACED);
        order.setTotal(BigDecimal.ZERO);
        order.setPaymentStatus("PENDING");

        // Associate user ID if user exists
        Optional<AppUser> userOpt = userRepository.findByEmailIgnoreCase(request.email());
        userOpt.ifPresent(appUser -> order.setUserId(appUser.getId()));

        BigDecimal total = BigDecimal.ZERO;
        for (Map.Entry<Long, Integer> entry : requestedQuantities.entrySet()) {
            Product product = productRepository.findById(entry.getKey())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + entry.getKey()));
            int quantity = entry.getValue();
            if (product.getStock() < quantity) {
                throw new BadRequestException("Only " + product.getStock() + " units left for " + product.getName());
            }

            product.setStock(product.getStock() - quantity);
            BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(quantity));
            total = total.add(lineTotal);

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProductId(product.getId());
            item.setProductName(product.getName());
            item.setUnitPrice(product.getPrice());
            item.setQuantity(quantity);
            item.setLineTotal(lineTotal);
            order.getItems().add(item);
        }

        order.setTotal(total);
        return toResponse(orderRepository.save(order));
    }

    public OrderResponse get(Long id) {
        CustomerOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + id));
        return toResponse(order);
    }

    public List<OrderResponse> findByEmail(String email) {
        return orderRepository.findByEmailIgnoreCaseOrderByCreatedAtDesc(email).stream()
                .map(this::toResponse)
                .toList();
    }

    public List<OrderResponse> listAll() {
        return orderRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public OrderResponse confirmPayment(Long orderId, String paymentId, String orderIdRef) {
        CustomerOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        order.setPaymentStatus("PAID");
        order.setRazorpayPaymentId(paymentId);
        order.setRazorpayOrderId(orderIdRef);
        order.setStatus(OrderStatus.PROCESSING);
        return toResponse(orderRepository.save(order));
    }

    private OrderResponse toResponse(CustomerOrder order) {
        List<OrderItemResponse> items = order.getItems().stream()
                .map(item -> new OrderItemResponse(
                        item.getProductId(),
                        item.getProductName(),
                        item.getUnitPrice(),
                        item.getQuantity(),
                        item.getLineTotal()))
                .toList();

        return new OrderResponse(
                order.getId(),
                order.getCustomerName(),
                order.getEmail(),
                order.getPhone(),
                order.getShippingAddress(),
                order.getTotal(),
                order.getCreatedAt(),
                order.getStatus(),
                order.getPaymentStatus(),
                order.getRazorpayPaymentId(),
                order.getRazorpayOrderId(),
                items);
    }
}
