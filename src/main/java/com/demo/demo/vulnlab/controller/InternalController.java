package com.demo.demo.vulnlab.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * "Internal-only" service. In a real deployment this would sit on a private
 * network segment - reachable via SSRF but never directly from the internet.
 */
@RestController
public class InternalController {

    @GetMapping("/internal/secret")
    public String secret() {
        return "INTERNAL-METADATA: admin_api_key=SUP3R-S3CR3T-K3Y\n"
                + "db_password=internal-db-pass\n"
                + "(you reached the internal service - via SSRF or directly!)";
    }
}
