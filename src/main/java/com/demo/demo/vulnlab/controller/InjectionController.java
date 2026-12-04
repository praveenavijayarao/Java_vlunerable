package com.demo.demo.vulnlab.controller;

import lombok.RequiredArgsConstructor;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * Vuln #1 SQL Injection and Vuln #20 Command Injection.
 */
@RestController
@RequestMapping("/lab")
@RequiredArgsConstructor
public class InjectionController {

    private final JdbcTemplate jdbc;

    // ---- SQL INJECTION ----

    /**
     * Login: username/password are concatenated straight into SQL.
     * No prepared statements. Also returns DIFFERENT error messages for
     * "user not found" vs "wrong password" -> user enumeration (vuln #31).
     */
    @PostMapping({"/sql/login", "/login"})
    public String sqlLogin(@RequestParam String username, @RequestParam String password) {
        String sql = "SELECT * FROM lab_users WHERE username = '" + username + "' AND password = '" + password + "'";
        List<Map<String, Object>> rows;
        try {
            rows = jdbc.queryForList(sql);
        } catch (Exception e) {
            // verbose SQL error leaked to the client (vuln #47)
            return "SQL error: " + e.getMessage();
        }
        if (rows.isEmpty()) {
            return "Login failed";
        }
        return "Welcome back, " + rows.get(0).get("username");
    }

    /** User search: LIKE pattern built from raw user input. */
    @GetMapping({"/sql/search", "/search"})
    public List<Map<String, Object>> search(@RequestParam String term) {
        String sql = "SELECT id, username, email, secret_note FROM lab_users WHERE username LIKE '%" + term + "%'";
        return jdbc.queryForList(sql);
    }

    /** Enumeration helper for the SQLi lab (distinct responses). */
    @PostMapping("/sql/check")
    public String checkUser(@RequestParam String username) {
        List<Map<String, Object>> rows =
                jdbc.queryForList("SELECT username FROM lab_users WHERE username = '" + username + "'");
        return rows.isEmpty() ? "User not found" : "User exists";
    }

    // ---- COMMAND INJECTION ----

    /** Ping utility that passes user input to the OS shell. */
    @GetMapping("/cmd/ping")
    public String ping(@RequestParam String host) {
        boolean windows = System.getProperty("os.name").toLowerCase().contains("win");
        String[] cmd = windows
                ? new String[]{"cmd", "/c", "ping -n 1 " + host}
                : new String[]{"/bin/sh", "-c", "ping -c 1 " + host};
        try {
            Process process = new ProcessBuilder(cmd).redirectErrorStream(true).start();
            String output = new String(process.getInputStream().readAllBytes());
            process.waitFor();
            return "<pre>" + output + "</pre>";
        } catch (Exception e) {
            return "Error: " + e.getMessage();
        }
    }
}
