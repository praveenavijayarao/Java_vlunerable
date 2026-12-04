package com.demo.demo.vulnlab.controller;

import jakarta.servlet.http.HttpServletResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;

/**
 * Vuln #15 Open Redirect and Vuln #19 CRLF Injection (log poisoning part;
 * the response-splitting part runs on the raw HTTP server on port 8081).
 */
@RestController
@RequestMapping("/lab/redirect")
public class RedirectVulnController {

    private static final Logger log = LoggerFactory.getLogger(RedirectVulnController.class);

    /** Open redirect: the client-supplied URL is used as-is. */
    @GetMapping("/go")
    public void go(@RequestParam String url, HttpServletResponse response) throws IOException {
        response.sendRedirect(url);
    }

    /** Log injection: user input is written to the log with no sanitization. */
    @GetMapping("/log")
    public String log(@RequestParam String msg) {
        log.info("USER-INPUT: " + msg);
        return "Logged: " + msg + "\n\nCheck the server console - "
                + "newlines in your input are NOT escaped (log poisoning).";
    }
}
