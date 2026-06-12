package com.example.ecomapp;

import com.example.ecomapp.config.JwtService;
import com.example.ecomapp.dto.AuthRequest;
import com.example.ecomapp.dto.SignupRequest;
import com.example.ecomapp.dto.ReturnRiskResponse;
import com.example.ecomapp.model.AppUser;
import com.example.ecomapp.model.Product;
import com.example.ecomapp.model.Review;
import com.example.ecomapp.repository.ProductRepository;
import com.example.ecomapp.repository.ReviewRepository;
import com.example.ecomapp.repository.UserRepository;
import com.example.ecomapp.service.ProductService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class EcomappApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ProductService productService;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    @Test
    void contextLoads() {
        assertNotNull(productService);
    }

    @Test
    void testReturnRiskScenarios() {
        // Create low-risk product
        Product lowRiskProduct = new Product();
        lowRiskProduct.setName("Low Risk Item");
        lowRiskProduct.setDescription("A high quality item");
        lowRiskProduct.setCategory("Electronics");
        lowRiskProduct.setPrice(new BigDecimal("19.99"));
        lowRiskProduct.setStock(20);
        lowRiskProduct = productRepository.save(lowRiskProduct);

        // Save a good review to set average rating to 5.0
        Review goodReview = new Review(lowRiskProduct, 999L, "Test Reviewer", 5, "Amazing quality, flawless!");
        reviewRepository.save(goodReview);

        // Assert LOW Risk
        ReturnRiskResponse lowRiskRes = productService.getReturnRisk(lowRiskProduct.getId());
        assertEquals("LOW", lowRiskRes.riskLevel());

        // Create medium-risk product due to Apparel category
        Product apparelProduct = new Product();
        apparelProduct.setName("Shirt");
        apparelProduct.setDescription("A nice shirt");
        apparelProduct.setCategory("Apparel");
        apparelProduct.setPrice(new BigDecimal("29.99"));
        apparelProduct.setStock(20);
        apparelProduct = productRepository.save(apparelProduct);

        ReturnRiskResponse medRiskRes = productService.getReturnRisk(apparelProduct.getId());
        assertEquals("MEDIUM", medRiskRes.riskLevel());
        assertTrue(medRiskRes.reasons().stream().anyMatch(r -> r.contains("Apparel")));

        // Create high-risk product due to low rating + keyword matches in review
        Product highRiskProduct = new Product();
        highRiskProduct.setName("High Risk Item");
        highRiskProduct.setDescription("Bad item description");
        highRiskProduct.setCategory("Electronics");
        highRiskProduct.setPrice(new BigDecimal("15.99"));
        highRiskProduct.setStock(2); // low stock (< 5) -> 1 medium risk factor
        highRiskProduct = productRepository.save(highRiskProduct);

        Review badReview1 = new Review(highRiskProduct, 999L, "Reviewer 1", 1, "It broke on first use! Defective!");
        Review badReview2 = new Review(highRiskProduct, 998L, "Reviewer 2", 2, "Poor quality and wrong size.");
        reviewRepository.save(badReview1);
        reviewRepository.save(badReview2);

        ReturnRiskResponse highRiskRes = productService.getReturnRisk(highRiskProduct.getId());
        assertEquals("HIGH", highRiskRes.riskLevel());
        assertTrue(highRiskRes.reasons().stream().anyMatch(r -> r.contains("broke") || r.contains("size") || r.contains("defect")));
    }

    @Test
    void testAuthControllerSignupAndLogin() throws Exception {
        String uniqueEmail = "new_test_user_" + System.currentTimeMillis() + "@ecomapp.com";
        SignupRequest signup = new SignupRequest("Test User", uniqueEmail, "password123");

        // Test signup
        mockMvc.perform(post("/api/auth/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(signup)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.email").value(uniqueEmail))
                .andExpect(jsonPath("$.role").value("ROLE_USER"));

        // Test login
        AuthRequest login = new AuthRequest(uniqueEmail, "password123");
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(login)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.email").value(uniqueEmail));
    }

    @Test
    void testAdminCrudAuthorization() throws Exception {
        Product newProduct = new Product();
        newProduct.setName("Admin Only Product");
        newProduct.setDescription("Only admins can create this");
        newProduct.setCategory("Books");
        newProduct.setPrice(new BigDecimal("9.99"));
        newProduct.setStock(10);

        // 1. Unauthenticated post should fail
        mockMvc.perform(post("/api/products")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(newProduct)))
                .andExpect(status().isForbidden());

        // 2. Regular user token post should fail
        String userToken = jwtService.generateToken("user@ecomapp.com");
        mockMvc.perform(post("/api/products")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(newProduct)))
                .andExpect(status().isForbidden());

        // 3. Admin token post should succeed
        String adminToken = jwtService.generateToken("admin@ecomapp.com");
        mockMvc.perform(post("/api/products")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(newProduct)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.name").value("Admin Only Product"));
    }
}

