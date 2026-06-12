package com.example.ecomapp.config;

import com.example.ecomapp.model.AppUser;
import com.example.ecomapp.model.Product;
import com.example.ecomapp.repository.ProductRepository;
import com.example.ecomapp.repository.UserRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {
    @Bean
    CommandLineRunner seedData(
            ProductRepository productRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {
            // Seed Users
            if (userRepository.count() == 0) {
                userRepository.saveAll(List.of(
                        new AppUser("Demo Admin", "admin@ecomapp.com", passwordEncoder.encode("admin123"), "ROLE_ADMIN"),
                        new AppUser("Demo User", "user@ecomapp.com", passwordEncoder.encode("user123"), "ROLE_USER")
                ));
            }

            // Seed Products
            if (productRepository.count() > 0) {
                return;
            }

            productRepository.saveAll(List.of(
                    product("Everyday Linen Shirt", "Breathable long-sleeve shirt with a structured collar.", "Apparel", "49.00", 34, "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=80", true),
                    product("Canvas Weekender Bag", "Durable carryall with padded laptop sleeve and brass hardware.", "Bags", "89.00", 18, "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80", true),
                    product("Ceramic Pour Over Set", "Minimal brewer, carafe, and reusable filter for slow mornings.", "Home", "64.00", 22, "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=80", false),
                    product("Wireless Desk Lamp", "Dimmable LED task lamp with wireless phone charging base.", "Electronics", "72.00", 15, "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80", true),
                    product("Leather Card Wallet", "Slim vegetable-tanned wallet with six card slots.", "Accessories", "38.00", 41, "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80", false),
                    product("Stoneware Dinner Set", "Four-place setting with plates, bowls, and mugs.", "Home", "118.00", 9, "https://images.unsplash.com/photo-1603199506016-b9a594b593c0?auto=format&fit=crop&w=900&q=80", false)
            ));
        };
    }

    private Product product(String name, String description, String category, String price, int stock, String imageUrl, boolean featured) {
        Product product = new Product();
        product.setName(name);
        product.setDescription(description);
        product.setCategory(category);
        product.setPrice(new BigDecimal(price));
        product.setStock(stock);
        product.setImageUrl(imageUrl);
        product.setFeatured(featured);
        return product;
    }
}
