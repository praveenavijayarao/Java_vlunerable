package com.demo.demo.vulnlab.service;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Stores cookies stolen through the XSS lab (vuln #2 -> #7).
 * This represents the attacker's loot server.
 */
@Component
public class StolenCookies {

    private final List<String> loot = Collections.synchronizedList(new ArrayList<>());

    public void add(String cookie) {
        loot.add(cookie);
    }

    public List<String> all() {
        synchronized (loot) {
            return new ArrayList<>(loot);
        }
    }
}
