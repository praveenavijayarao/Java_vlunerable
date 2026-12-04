package com.demo.demo.vulnlab.repository;

import com.demo.demo.vulnlab.entity.VulnUser;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface VulnUserRepository extends JpaRepository<VulnUser, Long> {

    Optional<VulnUser> findByUsername(String username);

    Optional<VulnUser> findByUsernameAndPassword(String username, String password);
}
