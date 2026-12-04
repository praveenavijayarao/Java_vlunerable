package com.demo.demo.vulnlab.service;

import jakarta.annotation.PostConstruct;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

/**
 * Mini raw-HTTP server on port 8081 for the CRLF-injection lab (vuln #19).
 *
 * Real servlet containers reject CR/LF in header values, so this lab exposes
 * a tiny hand-written HTTP server that writes user input straight into the
 * response headers - exactly like the vulnerable proxies/servers that
 * response-splitting exploits target in the wild.
 */
@Component
public class RawHttpServer {

    private static final Logger log = LoggerFactory.getLogger(RawHttpServer.class);

    @PostConstruct
    public void start() {
        Thread thread = new Thread(() -> {
            try (ServerSocket server = new ServerSocket(8081)) {
                log.info("[CRLF lab] raw HTTP server listening on port 8081");
                while (true) {
                    try (Socket socket = server.accept()) {
                        handle(socket);
                    } catch (Exception ignored) {
                        // keep serving
                    }
                }
            } catch (IOException e) {
                log.warn("[CRLF lab] could not start raw server on 8081: {}", e.getMessage());
            }
        });
        thread.setDaemon(true);
        thread.start();
    }

    private void handle(Socket socket) throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(socket.getInputStream()));
        String requestLine = reader.readLine();
        if (requestLine == null) {
            return;
        }

        String payload = "";
        int start = requestLine.indexOf("payload=");
        if (start > 0) {
            int end = requestLine.indexOf(' ', start);
            if (end < 0) {
                end = requestLine.length();
            }
            String encoded = requestLine.substring(start + 8, end);
            payload = URLDecoder.decode(encoded, StandardCharsets.UTF_8);
        }

        // VULNERABLE: payload is written directly into the response headers
        String response = "HTTP/1.1 302 Found\r\n"
                + "Location: " + payload + "\r\n"
                + "Content-Length: 0\r\n"
                + "\r\n";

        OutputStream out = socket.getOutputStream();
        out.write(response.getBytes(StandardCharsets.UTF_8));
        out.flush();
    }
}
