package com.demo.demo.vulnlab.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.InputStream;
import java.net.URL;

/**
 * Vuln #12 Server-Side Request Forgery.
 *
 * The server fetches ANY URL the client supplies: internal services,
 * the metadata endpoint (169.254.169.254 in real clouds), file:// URLs...
 */
@RestController
@RequestMapping("/lab/ssrf")
public class SsrfController {

    @GetMapping("/fetch")
    public String fetch(@RequestParam String url) {
        try (InputStream in = new URL(url).openStream()) {
            return new String(in.readAllBytes());
        } catch (Exception e) {
            return "SSRF error: " + e.getMessage();
        }
    }
}
