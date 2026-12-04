package com.demo.demo.vulnlab.controller;

import com.demo.demo.vulnlab.entity.VulnUser;
import com.demo.demo.vulnlab.repository.VulnUserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Vuln #5 Broken Access Control, Vuln #6 Authentication Bypass,
 * Vuln #43 Default Credentials, Vuln #49 Weak Password Policy,
 * Vuln #50 Missing Rate Limiting (nothing throttles these endpoints).
 */
@RestController
@RequestMapping("/lab/auth")
@RequiredArgsConstructor
public class AuthVulnController {

    private final VulnUserRepository userRepository;

    /**
     * Authentication bypass #1: a debug query parameter grants admin.
     * Also trusts a client-supplied "role" parameter.
     */
    @GetMapping("/panel")
    public String panel(@RequestParam(defaultValue = "false") boolean debug,
                        @RequestParam(defaultValue = "user") String role) {
        if (debug || "admin".equalsIgnoreCase(role)) {
            return "ADMIN PANEL: you have full control (bypassed auth via parameter!)";
        }
        return "regular user panel - nothing interesting";
    }

    /** Authentication bypass #2: the server blindly trusts the X-Role header. */
    @GetMapping("/trust-header")
    public String trustHeader(@RequestHeader(value = "X-Role", defaultValue = "user") String role) {
        if ("admin".equalsIgnoreCase(role)) {
            return "ADMIN DATA returned because X-Role header said 'admin'";
        }
        return "user-level data";
    }

    /** Default credentials: admin/admin123 are seeded and accepted here. */
    @PostMapping("/default-login")
    public String defaultLogin(@RequestParam String username, @RequestParam String password) {
        return userRepository.findByUsernameAndPassword(username, password)
                .map(u -> "Logged in as " + u.getUsername() + " (role=" + u.getRole() + ")")
                .orElse("Invalid credentials");
    }

    /** Weak password policy: any password is accepted, no rules at all. */
    @PostMapping("/register")
    public String register(@RequestParam String username, @RequestParam String password) {
        VulnUser user = VulnUser.builder()
                .username(username)
                .password(password)
                .role("USER")
                .build();
        userRepository.save(user);
        return "Registered user '" + username + "' (password accepted without any policy)";
    }

    /** No rate limiting: brute-force as many attempts as you like. */
    @PostMapping("/bruteforce-login")
    public String bruteforceLogin(@RequestParam String username, @RequestParam String password) {
        boolean ok = userRepository.findByUsernameAndPassword(username, password).isPresent();
        return ok ? "SUCCESS - password found!" : "FAILED - try again (no lockout, no throttling)";
    }
}
