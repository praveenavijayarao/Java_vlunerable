package com.demo.demo.dto.response;

public record RegisterResponse(
                Integer userId,
                String username,
                String email,
                String role,
                boolean active) {
}
