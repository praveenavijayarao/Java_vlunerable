package com.demo.demo.vulnlab.controller;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Vuln #18 Host Header Injection.
 *
 * Links (password-reset emails, activation URLs) are built from the
 * attacker-controllable Host header. Change the Host header and the
 * victim receives a link pointing to the attacker's domain.
 */
@RestController
@RequestMapping("/lab/host")
public class HostHeaderController {

    @GetMapping("/reset-link")
    public String resetLink(HttpServletRequest request, @RequestParam String username) {
        String host = request.getHeader("Host");
        return "<html><body>"
                + "<h2>Password reset email preview</h2>"
                + "<p>To: " + username + "@vulnlab.local</p>"
                + "<p>Reset your password:</p>"
                + "<p><b>http://" + host + "/lab/reset/confirm?username=" + username + "&token=PREDICTABLE</b></p>"
                + "<p class='tag'>The link was built from the Host header you sent. "
                + "Try: curl -H \"Host: evil.com\" http://localhost:8080/lab/host/reset-link?username=admin</p>"
                + "</body></html>";
    }
}
