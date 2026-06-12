package com.example.ecomapp.controller;

import com.example.ecomapp.exception.ResourceNotFoundException;
import com.example.ecomapp.model.AppUser;
import com.example.ecomapp.model.Product;
import com.example.ecomapp.model.WishlistItem;
import com.example.ecomapp.repository.UserRepository;
import com.example.ecomapp.repository.WishlistRepository;
import com.example.ecomapp.service.ProductService;
import java.security.Principal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {
    private final WishlistRepository wishlistRepository;
    private final UserRepository userRepository;
    private final ProductService productService;

    public WishlistController(
            WishlistRepository wishlistRepository,
            UserRepository userRepository,
            ProductService productService
    ) {
        this.wishlistRepository = wishlistRepository;
        this.userRepository = userRepository;
        this.productService = productService;
    }

    @GetMapping
    public List<WishlistItem> getWishlist(Principal principal) {
        AppUser user = userRepository.findByEmailIgnoreCase(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return wishlistRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
    }

    @PostMapping("/{productId}")
    @ResponseStatus(HttpStatus.CREATED)
    public WishlistItem addToWishlist(@PathVariable Long productId, Principal principal) {
        AppUser user = userRepository.findByEmailIgnoreCase(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Product product = productService.get(productId);

        return wishlistRepository.findByUserIdAndProductId(user.getId(), product.getId())
                .orElseGet(() -> wishlistRepository.save(new WishlistItem(user.getId(), product)));
    }

    @DeleteMapping("/{productId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeFromWishlist(@PathVariable Long productId, Principal principal) {
        AppUser user = userRepository.findByEmailIgnoreCase(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        WishlistItem item = wishlistRepository.findByUserIdAndProductId(user.getId(), productId)
                .orElseThrow(() -> new ResourceNotFoundException("Wishlist item not found"));
        wishlistRepository.delete(item);
    }
}
