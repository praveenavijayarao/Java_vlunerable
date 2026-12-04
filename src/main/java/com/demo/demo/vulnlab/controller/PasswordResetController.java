package com.demo.demo.vulnlab.controller;

import com.demo.demo.vulnlab.entity.VulnUser;
import com.demo.demo.vulnlab.repository.VulnUserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Vuln #30 Password Reset Vulnerabilities.
 *
 * The reset token is fully predictable: it is derived from the username
 * and the current minute, and the endpoint hands the reset link to ANY
 * caller without proving ownership of the account.
 */
@RestController
@RequestMapping({"/lab/reset", "/password-reset"})
@RequiredArgsConstructor
public class PasswordResetController {

    private final VulnUserRepository userRepository;

    /** Anyone can request a reset link for ANY username. */
    @GetMapping("/request")
    public String requestReset(@RequestParam String username) {
        if (userRepository.findByUsername(username).isEmpty()) {
            return "Unknown user";
        }
        String token = predictableToken(username);
        return "Reset link (development preview):\n\n"
                + "  http://localhost:8080/password-reset/confirm?username=" + username + "&token=" + token;
    }

    @GetMapping("/confirm")
    public String confirm(@RequestParam String username,
                          @RequestParam String token,
                          @RequestParam String newPassword) {
        if (!predictableToken(username).equals(token)) {
            return "Invalid token";
        }
        VulnUser user = userRepository.findByUsername(username).orElseThrow();
        user.setPassword(newPassword);
        userRepository.save(user);
        return "Password for '" + username + "' changed successfully";
    }

    /** Token = hex(hash(username + current minute)). Predictable by anyone. */
    private String predictableToken(String username) {
        long minute = System.currentTimeMillis() / 60000;
        return Integer.toHexString((username + ":" + minute).hashCode());
    }
}
