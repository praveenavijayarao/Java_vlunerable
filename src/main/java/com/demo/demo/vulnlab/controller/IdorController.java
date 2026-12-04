package com.demo.demo.vulnlab.controller;

import com.demo.demo.vulnlab.entity.VulnUser;
import com.demo.demo.vulnlab.repository.VulnUserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Vuln #4 IDOR, Vuln #32 API Authorization Flaws, Vuln #26 Mass Assignment.
 *
 * Every endpoint here completely skips authentication AND authorization.
 */
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class IdorController {

    private final VulnUserRepository userRepository;

    /** IDOR: fetch ANY user object (password included) by guessing the id. */
    @GetMapping("/users/{id}")
    public VulnUser user(@PathVariable Long id) {
        return userRepository.findById(id).orElse(null);
    }

    @GetMapping("/users")
    public List<VulnUser> allUsers() {
        return userRepository.findAll();
    }

    /** API authorization flaw: destructive admin action with zero checks. */
    @DeleteMapping("/admin/users/{id}")
    public String deleteUser(@PathVariable Long id) {
        userRepository.deleteById(id);
        return "User " + id + " deleted (no authorization check!)";
    }

    /**
     * Mass assignment: the request body is bound DIRECTLY to the entity,
     * so a client can also set role/secretNote/anything else on the object.
     */
    @PostMapping("/register")
    public VulnUser massAssignment(@RequestBody VulnUser user) {
        return userRepository.save(user);
    }
}
