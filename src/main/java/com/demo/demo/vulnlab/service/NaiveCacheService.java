package com.demo.demo.vulnlab.service;

import org.springframework.stereotype.Component;

import java.util.concurrent.ConcurrentHashMap;
import java.util.Map;

/**
 * Naive web cache for the web-cache-poisoning and web-cache-deception labs
 * (vuln #28, #29). The key is ONLY the request path - it completely ignores
 * the Host header, X-Forwarded-Host and cookies, which is what makes both
 * attacks possible.
 */
@Component
public class NaiveCacheService {

    private final Map<String, String> cache = new ConcurrentHashMap<>();

    public String get(String path) {
        return cache.get(path);
    }

    public void put(String path, String content) {
        cache.put(path, content);
    }

    public void clear() {
        cache.clear();
    }
}
