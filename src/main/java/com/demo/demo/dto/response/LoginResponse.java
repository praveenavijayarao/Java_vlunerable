package com.demo.demo.dto.response;

public record LoginResponse(

                Integer userId,
                String username,
                String email,
                String role,
                String phone,
                boolean active,
                String token

) {
}
