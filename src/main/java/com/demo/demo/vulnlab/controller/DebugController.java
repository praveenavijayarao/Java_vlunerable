package com.demo.demo.vulnlab.controller;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Vuln #31 Information Disclosure, Vuln #40 Debug Mode,
 * Vuln #47 Verbose Error Messages, Vuln #48 Unrestricted HTTP Methods.
 */
@RestController
@RequestMapping("/lab/debug")
public class DebugController {

    /** Unhandled exception -> full stack trace shown in the browser. */
    @GetMapping("/divide")
    public int divide(@RequestParam int a, @RequestParam int b) {
        return a / b;
    }

    /** Environment variables leaked to anyone who asks. */
    @GetMapping("/env")
    public Map<String, String> env() {
        return System.getenv();
    }

    /** Version disclosure: exact software versions handed out freely. */
    @GetMapping("/info")
    public Map<String, Object> info() {
        return Map.of(
                "app", "vulnlab",
                "spring-boot", "4.1.2",
                "java", System.getProperty("java.version"),
                "os", System.getProperty("os.name"),
                "database", "H2 (web console exposed at /h2-console)",
                "actuator", "all endpoints exposed under /actuator",
                "debug-mode", true);
    }

    /** One URL that answers GET/POST/PUT/PATCH/DELETE/OPTIONS/TRACE. */
    @RequestMapping(value = "/users/{id}", method = {
            RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT,
            RequestMethod.PATCH, RequestMethod.DELETE, RequestMethod.OPTIONS,
            RequestMethod.TRACE})
    public String anyMethod(@PathVariable String id, HttpServletRequest request) {
        return "Handled " + request.getMethod() + " /lab/debug/users/" + id
                + " - no method restrictions, no authorization";
    }
}
