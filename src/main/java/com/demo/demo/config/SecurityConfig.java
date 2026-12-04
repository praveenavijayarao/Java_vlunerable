package com.demo.demo.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

/**
 * INTENTIONALLY WEAK security configuration for the vulnerable training lab.
 *
 * - CSRF protection fully disabled                    (vuln #3)
 * - Every default security header disabled            (vuln #16, #42)
 *   (no X-Frame-Options -> clickjacking, no X-Content-Type-Options, ...)
 * - Every endpoint is public, no authentication       (vuln #5, #32, #36)
 *
 * WARNING: This project is a deliberately vulnerable application for
 * security training only. Never run it outside an isolated lab environment.
 */
@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .headers(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
