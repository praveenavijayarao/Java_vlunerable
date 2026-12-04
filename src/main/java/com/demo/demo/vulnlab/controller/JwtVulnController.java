package com.demo.demo.vulnlab.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import java.util.Base64;
import java.util.Map;

/**
 * Vuln #23 JWT Misconfiguration.
 *
 * - Tokens are signed with a brute-forceable weak secret ("secret")
 * - alg=none tokens are accepted without any signature check
 * - Expired tokens are accepted (exp is never validated)
 */
@RestController
@RequestMapping("/lab/jwt")
public class JwtVulnController {

    private static final String WEAK_SECRET = "secret";

    private final ObjectMapper mapper = new ObjectMapper();

    /** Issues a token signed with the weak secret. */
    @GetMapping("/issue")
    public String issue(@RequestParam String username,
                        @RequestParam(defaultValue = "USER") String role) throws Exception {
        Map<String, Object> header = Map.of("alg", "HS256", "typ", "JWT");
        Map<String, Object> payload = Map.of(
                "sub", username,
                "role", role,
                "exp", System.currentTimeMillis() / 1000 + 3600);
        return sign(header, payload, WEAK_SECRET);
    }

    /**
     * Verification endpoint with THREE flaws:
     * 1) alg=none accepted (signature completely ignored)
     * 2) weak signing secret ("secret")
     * 3) exp claim never checked
     */
    @GetMapping("/verify")
    public String verify(@RequestParam String token) throws Exception {
        String[] parts = token.split("\\.");
        if (parts.length < 2) {
            return "Invalid JWT format";
        }
        String headerJson = new String(Base64.getUrlDecoder().decode(parts[0]));
        String payloadJson = new String(Base64.getUrlDecoder().decode(parts[1]));
        JsonNode header = mapper.readTree(headerJson);
        JsonNode payload = mapper.readTree(payloadJson);

        String alg = header.path("alg").asText("none");
        if ("none".equals(alg)) {
            return "ACCEPTED (alg=none - signature ignored!) -> " + payloadJson;
        }

        // NOTE: exp is never checked, expired tokens pass fine
        String expected = hmacSign(parts[0] + "." + parts[1], WEAK_SECRET);
        if (expected.equals(parts[2])) {
            return "ACCEPTED -> " + payloadJson;
        }
        return "Signature mismatch";
    }

    private String sign(Map<String, Object> header, Map<String, Object> payload, String secret) throws Exception {
        String h = b64(mapper.writeValueAsBytes(header));
        String p = b64(mapper.writeValueAsBytes(payload));
        return h + "." + p + "." + hmacSign(h + "." + p, secret);
    }

    private String hmacSign(String data, String secret) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(), "HmacSHA256"));
        return b64(mac.doFinal(data.getBytes()));
    }

    private String b64(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
