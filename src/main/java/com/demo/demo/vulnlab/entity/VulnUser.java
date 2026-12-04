package com.demo.demo.vulnlab.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Lab user. Passwords are stored in PLAINTEXT on purpose so that
 * SQL injection / mass assignment / IDOR demos can read them back.
 */
@Entity
@Table(name = "lab_users")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VulnUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String username;

    private String email;

    private String password;

    private String role;

    private String secretNote;
}
