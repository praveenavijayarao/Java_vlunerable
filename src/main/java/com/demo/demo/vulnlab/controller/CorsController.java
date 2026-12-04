package com.demo.demo.vulnlab.controller;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Vuln #22 CORS Misconfiguration.
 *
 * The Origin header is reflected verbatim together with
 * Access-Control-Allow-Credentials: true - any website can read this
 * data with the victim's cookies. (The global CORS config in
 * WeakSecurityBeans does the same for every /api/** route.)
 */
@RestController
@RequestMapping("/lab/cors")
public class CorsController {

    @GetMapping("/profile")
    public ResponseEntity<Map<String, String>> profile(
            @RequestHeader(value = "Origin", required = false) String origin) {

        HttpHeaders headers = new HttpHeaders();
        if (origin != null) {
            headers.set("Access-Control-Allow-Origin", origin);  // reflects ANY origin
            headers.set("Access-Control-Allow-Credentials", "true");
            headers.set("Vary", "Origin");
        }
        Map<String, String> body = Map.of(
                "username", "alice",
                "secret", "alice-private-data-visible-cross-origin");
        return new ResponseEntity<>(body, headers, HttpStatus.OK);
    }
}
