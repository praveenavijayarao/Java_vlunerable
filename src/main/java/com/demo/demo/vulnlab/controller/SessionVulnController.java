package com.demo.demo.vulnlab.controller;

import com.demo.demo.vulnlab.service.SessionStore;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Vuln #7 Session Hijacking and Vuln #8 Session Fixation.
 */
@RestController
@RequestMapping("/lab/session")
@RequiredArgsConstructor
public class SessionVulnController {

    private final SessionStore sessions;

    // ---- SESSION FIXATION ----
    // The SID is known to the attacker and is NEVER rotated on login.

    @GetMapping("/init")
    public String init() {
        String sid = sessions.create("anonymous");
        return "Your session SID: " + sid
                + "\n\nStep 2: make the victim log in with this SID:"
                + "\n  /lab/session/login?username=alice&sid=" + sid
                + "\nStep 3: check who YOU are now: /lab/session/whoami?sid=" + sid;
    }

    @GetMapping("/login")
    public String login(@RequestParam String username,
                        @RequestParam String sid,
                        HttpServletResponse response) {
        sessions.bind(sid, username); // SID NOT rotated after authentication!
        Cookie cookie = new Cookie("fixsid", sid);
        cookie.setHttpOnly(false);
        cookie.setSecure(false);
        cookie.setPath("/");
        response.addCookie(cookie);
        return "Logged in as '" + username + "' with SID " + sid + " (SID was not rotated!)";
    }

    @GetMapping("/whoami")
    public String whoami(@RequestParam String sid) {
        return "Session user: " + sessions.getUser(sid);
    }

    // ---- SESSION HIJACKING ----
    // Cookie without HttpOnly/Secure flags: XSS can read it, attackers replay it.

    @GetMapping("/cookie-login")
    public String cookieLogin(@RequestParam String username, HttpServletResponse response) {
        Cookie cookie = new Cookie("session", username);
        cookie.setHttpOnly(false); // readable by JavaScript (stolen via XSS)
        cookie.setSecure(false);   // sent over plain HTTP too
        cookie.setPath("/");
        response.addCookie(cookie);
        return "Cookie 'session=" + username + "' set WITHOUT HttpOnly/Secure flags."
                + "\n\n1) Steal it with the XSS lab"
                + "\n2) Replay it here: /lab/session/cookie-whoami";
    }

    @GetMapping("/cookie-whoami")
    public String cookieWhoami(@CookieValue(defaultValue = "anonymous") String session) {
        if ("admin".equals(session)) {
            return "ADMIN SESSION: you successfully hijacked the admin account!";
        }
        return "Session user: " + session;
    }
}
