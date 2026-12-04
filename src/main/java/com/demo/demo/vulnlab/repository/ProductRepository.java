package com.demo.demo.vulnlab.repository;

import com.demo.demo.vulnlab.entity.Product;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
}
