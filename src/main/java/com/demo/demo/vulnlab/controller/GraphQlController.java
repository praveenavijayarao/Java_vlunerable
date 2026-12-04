package com.demo.demo.vulnlab.controller;

import com.demo.demo.vulnlab.entity.VulnUser;
import com.demo.demo.vulnlab.repository.VulnUserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * Vuln #27 GraphQL Vulnerabilities (simulated).
 *
 * A naive GraphQL-like endpoint: introspection is enabled, there is NO
 * authorization on any query, fields are exposed verbosely, and
 * batched queries are accepted.
 */
@RestController
@RequestMapping("/lab/graphql")
@RequiredArgsConstructor
public class GraphQlController {

    private final VulnUserRepository userRepository;

    @PostMapping
    public Object graphql(@RequestBody Map<String, Object> body) {
        Object rawQuery = body.get("query");
        if (rawQuery == null) {
            return error("Missing 'query' field", true);
        }
        String query = String.valueOf(rawQuery);

        // Introspection fully enabled
        if (query.contains("__schema") || query.contains("__type")) {
            return Map.of("data", Map.of("__schema", Map.of(
                    "queryType", Map.of("name", "Query"),
                    "types", List.of(Map.of(
                            "name", "User",
                            "fields", List.of(
                                    Map.of("name", "id", "type", "Int"),
                                    Map.of("name", "username", "type", "String"),
                                    Map.of("name", "email", "type", "String"),
                                    Map.of("name", "password", "type", "String"),
                                    Map.of("name", "role", "type", "String"),
                                    Map.of("name", "secretNote", "type", "String")))))));
        }

        // No authorization: ANY caller can dump every user with passwords
        if (query.toLowerCase().contains("users")) {
            List<VulnUser> users = userRepository.findAll();
            return Map.of("data", Map.of("users", users));
        }

        if (query.toLowerCase().contains("me")) {
            return Map.of("data", Map.of("me",
                    Map.of("id", 1, "username", "admin", "role", "ADMIN")));
        }

        // Verbose field-error message leaks the schema
        return error("Cannot query field '" + firstToken(query) + "' on type 'Query'. "
                + "Did you mean 'users', 'me' or '__schema'?", true);
    }

    private String firstToken(String query) {
        int open = query.indexOf('{');
        return open >= 0 ? query.substring(open + 1).trim().split("[\\s(]")[0] : query;
    }

    private Map<String, Object> error(String message, boolean verbose) {
        return Map.of("errors", List.of(Map.of("message", message, "verbose", verbose)));
    }
}
