package com.demo.demo.vulnlab.controller;

import com.demo.demo.vulnlab.service.NaiveCacheService;

import jakarta.servlet.http.HttpServletRequest;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Vuln #28 Web Cache Poisoning and Vuln #29 Web Cache Deception.
 *
 * The "cache" keys entries ONLY by path - it ignores the Host header,
 * X-Forwarded-Host, cookies, everything.
 */
@RestController
@RequestMapping("/lab/cache")
@RequiredArgsConstructor
public class CacheController {

    private final NaiveCacheService cache;

    /**
     * CACHE POISONING: the page embeds the Host header in a script URL and
     * is cached keyed by path only. First request with a malicious Host
     * poisons the cache for every later visitor.
     */
    @GetMapping("/poison")
    public String poison(HttpServletRequest request) {
        String key = request.getRequestURI();
        String cached = cache.get(key);
        if (cached != null) {
            return cached + "\n<!-- served from cache -->";
        }
        String host = request.getHeader("Host");
        String page = "<html><body>"
                + "<h2>News portal</h2>"
                + "<p>This page embeds a script from your Host header.</p>"
                + "<script src=\"http://" + host + "/mal.js\"></script>"
                + "</body></html>";
        cache.put(key, page);
        return page + "\n<!-- cached under key: " + key + " -->";
    }

    /**
     * CACHE DECEPTION: sensitive data cached under an attacker-chosen
     * extension. A cache hit is served WITHOUT the auth check.
     */
    @GetMapping("/account/{suffix}")
    public String account(@PathVariable String suffix,
                          @CookieValue(defaultValue = "anonymous") String session) {
        String key = "/lab/cache/account/" + suffix;

        String cached = cache.get(key);
        if (cached != null) {
            return cached + "\n<!-- served from cache WITHOUT authentication -->";
        }

        if (!"admin".equals(session)) {
            return "403 - authentication required (session cookie must be 'admin')";
        }

        String content = "SENSITIVE ACCOUNT DATA:\n"
                + "credit_card=4111-1111-1111-1111\n"
                + "cvv=123\n"
                + "ssn=123-45-6789";
        cache.put(key, content);
        return content + "\n<!-- cached under key: " + key + " -->";
    }

    @GetMapping("/clear")
    public String clear() {
        cache.clear();
        return "Cache cleared";
    }
}
