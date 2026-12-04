
package com.demo.demo.service;

import com.demo.demo.dto.request.LoginRequest;
import com.demo.demo.dto.request.RegisterRequest;
import com.demo.demo.dto.response.LoginResponse;
import com.demo.demo.dto.response.RegisterResponse;
import com.demo.demo.entity.User;
import com.demo.demo.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {

        private final UserRepository userRepository;
        private final PasswordEncoder passwordEncoder;
        private final JwtUtils jwtUtils;

        private static final String DEFAULT_PASSWORD = "Welcome@123";

        // REGISTER
        public RegisterResponse register(RegisterRequest request) {

                System.out.println("1. Entering register method");

                String email = request.email().trim().toLowerCase();

                // Check duplicate email
                if (userRepository.existsByEmail(email)) {
                        throw new RuntimeException("Email already registered");
                }

                // Create user
                User user = User.builder()
                                .username(request.username().trim())
                                .email(email)
                                .password(passwordEncoder.encode(DEFAULT_PASSWORD))
                                .phone(request.phone())
                                .role("CUSTOMER")
                                .active(true)
                                .createdAt(LocalDateTime.now())
                                .build();

                System.out.println("2. User object created");

                // Save user in MongoDB
                User savedUser;

                try {
                        savedUser = userRepository.save(user);

                        System.out.println("3. USER SAVED SUCCESSFULLY");
                        System.out.println("Saved User ID: " + savedUser.getId());
                        System.out.println("Total users: " + userRepository.count());

                } catch (Exception e) {
                        System.err.println("ERROR WHILE SAVING USER:");
                        e.printStackTrace();
                        throw new RuntimeException(
                                        "Failed to save user in MongoDB", e);
                }

                // Generate JWT token
                String token = jwtUtils.generateToken(
                                savedUser.getEmail(),
                                savedUser.getRole());

                // Return response
                return new RegisterResponse(
                                savedUser.getId(),
                                savedUser.getUsername(),
                                savedUser.getEmail(),
                                savedUser.getRole(),
                                savedUser.isActive());
        }

        // LOGIN
        public LoginResponse login(LoginRequest request) {

                String email = request.email().trim().toLowerCase();

                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

                if (!user.isActive() ||
                                !passwordEncoder.matches(
                                                request.password(),
                                                user.getPassword())) {

                        throw new RuntimeException("Invalid email or password");
                }

                String token = jwtUtils.generateToken(
                                user.getEmail(),
                                user.getRole());

                return new LoginResponse(
                                user.getId(),
                                user.getUsername(),
                                user.getEmail(),
                                user.getRole(),
                                user.getPhone(),
                                user.isActive(),
                                token);
        }
}
