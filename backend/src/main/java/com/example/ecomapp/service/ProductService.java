package com.example.ecomapp.service;

import com.example.ecomapp.exception.ResourceNotFoundException;
import com.example.ecomapp.model.AppUser;
import com.example.ecomapp.model.Product;
import com.example.ecomapp.model.Review;
import com.example.ecomapp.repository.ProductRepository;
import com.example.ecomapp.repository.ReviewRepository;
import com.example.ecomapp.repository.UserRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ProductService {
    private final ProductRepository productRepository;
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;

    public ProductService(
            ProductRepository productRepository,
            ReviewRepository reviewRepository,
            UserRepository userRepository
    ) {
        this.productRepository = productRepository;
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
    }

    public List<Product> list(String search) {
        List<Product> products;
        if (search == null || search.isBlank()) {
            products = productRepository.findAll();
        } else {
            products = productRepository.findByNameContainingIgnoreCaseOrCategoryContainingIgnoreCase(search, search);
        }
        products.forEach(this::populateRatingMetrics);
        return products;
    }

    public List<Product> featured() {
        List<Product> products = productRepository.findByFeaturedTrue();
        products.forEach(this::populateRatingMetrics);
        return products;
    }

    public Product get(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
        populateRatingMetrics(product);
        return product;
    }

    private void populateRatingMetrics(Product product) {
        product.setReviewCount(reviewRepository.getReviewCount(product.getId()));
        product.setAverageRating(reviewRepository.getAverageRating(product.getId()));
    }

    public Product create(Product product) {
        return productRepository.save(product);
    }

    public Product update(Long id, Product productDetails) {
        Product product = get(id);
        product.setName(productDetails.getName());
        product.setDescription(productDetails.getDescription());
        product.setCategory(productDetails.getCategory());
        product.setPrice(productDetails.getPrice());
        product.setStock(productDetails.getStock());
        product.setImageUrl(productDetails.getImageUrl());
        product.setFeatured(productDetails.isFeatured());
        return productRepository.save(product);
    }

    public void delete(Long id) {
        Product product = get(id);
        productRepository.delete(product);
    }

    public Review addReview(Long productId, String email, int rating, String comment) {
        Product product = get(productId);
        AppUser user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
        Review review = new Review(product, user.getId(), user.getName(), rating, comment);
        Review saved = reviewRepository.save(review);
        populateRatingMetrics(product);
        return saved;
    }

    public List<Review> getReviews(Long productId) {
        get(productId); // verify product exists
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId);
    }

    public com.example.ecomapp.dto.ReturnRiskResponse getReturnRisk(Long productId) {
        Product product = get(productId);
        java.util.List<String> reasons = new java.util.ArrayList<>();
        boolean isHighRisk = false;
        int mediumRiskCount = 0;

        // 1. Rating check
        double avgRating = product.getAverageRating();
        int reviewCount = product.getReviewCount();
        if (reviewCount > 0) {
            if (avgRating < 3.0) {
                isHighRisk = true;
                reasons.add("The product has a low average rating of " + String.format("%.1f", avgRating) + "/5.0.");
            } else if (avgRating < 3.8) {
                mediumRiskCount++;
                reasons.add("The product has a mediocre average rating of " + String.format("%.1f", avgRating) + "/5.0.");
            }
        }

        // 2. Category check
        if ("Apparel".equalsIgnoreCase(product.getCategory())) {
            mediumRiskCount++;
            reasons.add("Apparel items frequently have sizing/fit discrepancies leading to higher returns.");
        }

        // 3. Stock level check
        if (product.getStock() < 5) {
            mediumRiskCount++;
            reasons.add("Stock is critically low (" + product.getStock() + " left), which increases the likelihood of receiving display units or order cancellation.");
        }

        // 4. Price check
        if (product.getPrice() != null && product.getPrice().compareTo(new java.math.BigDecimal("100.00")) > 0) {
            if (reviewCount == 0 || avgRating < 4.0) {
                mediumRiskCount++;
                reasons.add("Premium products (above $100) are scrutinized heavily and returned more easily if not rated highly.");
            }
        }

        // 5. Review content check for keyword matches
        List<Review> reviews = reviewRepository.findByProductIdOrderByCreatedAtDesc(productId);
        java.util.List<String> keywordsFound = new java.util.ArrayList<>();
        String[] keywords = {"broke", "torn", "size", "fit", "defective", "defect", "damaged", "damage", "returned", "return", "poor quality", "bad quality"};
        for (Review r : reviews) {
            if (r.getComment() != null) {
                String commentLower = r.getComment().toLowerCase();
                for (String kw : keywords) {
                    if (commentLower.contains(kw) && !keywordsFound.contains(kw)) {
                        keywordsFound.add(kw);
                    }
                }
            }
        }
        if (!keywordsFound.isEmpty()) {
            if (keywordsFound.size() >= 2) {
                isHighRisk = true;
                reasons.add("Reviews highlight recurring issues: " + String.join(", ", keywordsFound));
            } else {
                mediumRiskCount++;
                reasons.add("A review mentions potential issue: " + keywordsFound.get(0));
            }
        }

        // Determine overall risk
        String riskLevel = "LOW";
        if (isHighRisk || mediumRiskCount >= 3) {
            riskLevel = "HIGH";
        } else if (mediumRiskCount >= 1) {
            riskLevel = "MEDIUM";
        }

        if (reasons.isEmpty()) {
            reasons.add("This product has high ratings, solid stock levels, and a clean track record.");
        }

        return new com.example.ecomapp.dto.ReturnRiskResponse(riskLevel, reasons);
    }
}
