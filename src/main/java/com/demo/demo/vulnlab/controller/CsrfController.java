package com.demo.demo.vulnlab.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Vuln #3 Cross-Site Request Forgery.
 *
 * State-changing action with NO CSRF token check. Any page on the internet
 * can submit this form with the victim's cookies attached.
 */
@RestController
@RequestMapping("/lab/bank")
public class CsrfController {

    @PostMapping("/transfer")
    public String transfer(@RequestParam String to, @RequestParam double amount) {
        return "Transferred $" + amount + " to account '" + to + "' (no CSRF token was required!)";
    }
}
