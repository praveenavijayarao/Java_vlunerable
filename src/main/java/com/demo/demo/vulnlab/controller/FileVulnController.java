package com.demo.demo.vulnlab.controller;

import org.springframework.expression.ExpressionParser;
import org.springframework.expression.spel.standard.SpelExpressionParser;
import org.springframework.expression.spel.support.StandardEvaluationContext;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Vuln #9 Directory Traversal, Vuln #10 LFI, Vuln #11 RFI,
 * Vuln #37 Exposed .env, Vuln #38 Exposed .git,
 * Vuln #39 Directory Listing, Vuln #46 Backup File Exposure.
 */
@RestController
@RequestMapping("/lab/file")
public class FileVulnController {

    /** Lab folder that holds the sample files the app is allowed to serve. */
    private static final Path LAB_DIR =
            Path.of("src", "main", "resources", "static", "labfiles");

    /** Simulated web-server document root with "accidentally" exposed files. */
    private static final Path SERVER_ROOT =
            Path.of("src", "main", "resources", "static", "labfiles", "server-root");

    // ---- DIRECTORY TRAVERSAL ----

    /** Downloads a file; ../ is never blocked -> arbitrary file read. */
    @GetMapping("/download")
    public String download(@RequestParam String file) {
        try {
            Path target = LAB_DIR.resolve(file).normalize();
            return Files.readString(target);
        } catch (Exception e) {
            return "Error: " + e.getMessage();
        }
    }

    // ---- LFI ----

    /** "Template include" that reads a local file into the page. */
    @GetMapping("/lfi")
    public String lfi(@RequestParam String page) {
        try {
            String content = Files.readString(LAB_DIR.resolve(page).normalize());
            return "<html><body><h2>Local template include</h2><pre>" + content + "</pre></body></html>";
        } catch (Exception e) {
            return "Error: " + e.getMessage();
        }
    }

    // ---- RFI ----

    /**
     * Fetches a REMOTE template over the network and evaluates any ${...}
     * expressions inside it with SpEL -> remote code execution.
     */
    @GetMapping("/rfi")
    public String rfi(@RequestParam String url) {
        try {
            String content = fetch(url);
            return evaluateTemplate(content);
        } catch (Exception e) {
            return "Error: " + e.getMessage();
        }
    }

    // ---- EXPOSED SERVER FILES (.env / .git / backups) ----

    /** Serves files straight out of the (simulated) server document root. */
    @GetMapping("/serverfiles")
    public String serverFile(@RequestParam String file) {
        try {
            return Files.readString(SERVER_ROOT.resolve(file).normalize());
        } catch (Exception e) {
            return "Error: " + e.getMessage();
        }
    }

    // ---- DIRECTORY LISTING ----

    /** Lists ANY directory on the machine, with clickable links. */
    @GetMapping("/browse")
    public String browse(@RequestParam(defaultValue = "src/main/resources/static/labfiles/server-root") String dir) {
        File directory = new File(dir);
        StringBuilder html = new StringBuilder("<html><body><h2>Directory listing: " + dir + "</h2><ul>");
        File[] files = directory.listFiles();
        if (files != null) {
            for (File f : files) {
                html.append("<li><a href=\"/lab/file/browse?dir=")
                        .append(dir).append("/").append(f.getName()).append("\">")
                        .append(f.getName()).append("</a>")
                        .append(f.isDirectory() ? " [dir]" : " [file]").append("</li>");
            }
        } else {
            html.append("<li>Not a directory or unreadable</li>");
        }
        return html.append("</ul></body></html>").toString();
    }

    // ---- helpers ----

    private String fetch(String url) throws IOException {
        try (InputStream in = new URL(url).openStream()) {
            return new String(in.readAllBytes());
        }
    }

    /** Evaluates ${expression} blocks inside the fetched "template". */
    private String evaluateTemplate(String template) {
        Pattern pattern = Pattern.compile("\\$\\{(.*?)}");
        Matcher matcher = pattern.matcher(template);
        StringBuilder result = new StringBuilder();
        ExpressionParser parser = new SpelExpressionParser();
        StandardEvaluationContext context = new StandardEvaluationContext();
        while (matcher.find()) {
            try {
                Object value = parser.parseExpression(matcher.group(1)).getValue(context);
                matcher.appendReplacement(result, Matcher.quoteReplacement(String.valueOf(value)));
            } catch (Exception e) {
                matcher.appendReplacement(result, Matcher.quoteReplacement("ERR:" + e.getMessage()));
            }
        }
        matcher.appendTail(result);
        return result.toString();
    }
}
