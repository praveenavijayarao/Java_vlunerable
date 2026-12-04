package com.demo.demo.vulnlab.service;

import org.springframework.stereotype.Component;

import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.Map;

/**
 * Session store for the session-fixation lab (vuln #8).
 *
 * The SID is chosen/known by the attacker and NEVER rotated after login,
 * so an attacker who knows the SID inherits the victim's session.
 */
@Component
public class SessionStore {

    private final Map<String, String> sessions = new ConcurrentHashMap<>();

    /** Creates a session bound to the given user and returns the SID. */
    public String create(String username) {
        String sid = UUID.randomUUID().toString().substring(0, 8);
        sessions.put(sid, username);
        return sid;
    }

    /** Binds a user to an EXISTING SID without rotating it (the flaw). */
    public void bind(String sid, String username) {
        sessions.put(sid, username);
    }

    public String getUser(String sid) {
        return sessions.get(sid);
    }

    public void destroy(String sid) {
        sessions.remove(sid);
    }
}
