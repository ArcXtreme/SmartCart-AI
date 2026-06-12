package com.example.ecomapp.repository;

import com.example.ecomapp.model.CustomerOrder;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {
    List<CustomerOrder> findByEmailIgnoreCaseOrderByCreatedAtDesc(String email);
}
