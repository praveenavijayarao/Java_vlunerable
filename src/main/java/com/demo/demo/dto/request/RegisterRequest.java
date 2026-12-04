package com.demo.demo.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
// import jakarta.validation.constraints.Size;

public record RegisterRequest(

        @NotBlank(message = "Username is required") String username,

        @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") String email,

        // @NotBlank(message = "Password is required")
        // @Size(min = 8, message = "Password must be at least 8 characters")
        // String password,

        @NotBlank(message = "Phone is required") @Pattern(regexp = "^[0-9]{10}$", message = "Phone number must contain exactly 10 digits") String phone

) {
}
