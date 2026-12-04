package com.demo.demo.vulnlab.service;

import lombok.RequiredArgsConstructor;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Seeds the lab database with default-credential users, comments,
 * products and bank accounts. Plaintext passwords on purpose.
 */
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final JdbcTemplate jdbc;

    @Override
    public void run(String... args) {
        Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM lab_users", Integer.class);
        if (count != null && count > 0) {
            return;
        }

        // Vuln #43: default credentials - admin / admin123
        jdbc.update("INSERT INTO lab_users (username, email, password, role, secret_note) VALUES (?,?,?,?,?)",
                "admin", "admin@vulnlab.local", "admin123", "ADMIN", "The admin secret note: vpn_password=adm1n-vpn");
        jdbc.update("INSERT INTO lab_users (username, email, password, role, secret_note) VALUES (?,?,?,?,?)",
                "alice", "alice@vulnlab.local", "password123", "USER", "Alice's birthday wishlist");
        jdbc.update("INSERT INTO lab_users (username, email, password, role, secret_note) VALUES (?,?,?,?,?)",
                "bob", "bob@vulnlab.local", "summer2024", "USER", "Bob's credit card: 4111-1111-1111-1111");
        jdbc.update("INSERT INTO lab_users (username, email, password, role, secret_note) VALUES (?,?,?,?,?)",
                "charlie", "charlie@vulnlab.local", "qwerty", "USER", "Charlie: leave me alone");
        jdbc.update("INSERT INTO lab_users (username, email, password, role, secret_note) VALUES (?,?,?,?,?)",
                "mallory", "mallory@vulnlab.local", "hunter2", "USER", "Mallory is the attacker persona");

        jdbc.update("INSERT INTO lab_comments (author, content) VALUES (?,?)",
                "admin", "Welcome to the lab! Try the stored XSS on the comment board.");
        jdbc.update("INSERT INTO lab_comments (author, content) VALUES (?,?)",
                "alice", "Nice app, but something feels off with the search box...");

        jdbc.update("INSERT INTO product (name, price) VALUES (?,?)", "Laptop", 1000.0);
        jdbc.update("INSERT INTO product (name, price) VALUES (?,?)", "Phone", 500.0);
        jdbc.update("INSERT INTO product (name, price) VALUES (?,?)", "Monitor", 300.0);

        jdbc.update("INSERT INTO bank_account (owner, balance) VALUES (?,?)", "victim", 1000.0);
        jdbc.update("INSERT INTO bank_account (owner, balance) VALUES (?,?)", "attacker", 100.0);
        jdbc.update("INSERT INTO bank_account (owner, balance) VALUES (?,?)", "admin", 99999.0);
    }
}
