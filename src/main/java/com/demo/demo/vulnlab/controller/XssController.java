package com.demo.demo.vulnlab.controller;

import com.demo.demo.vulnlab.entity.Comment;
import com.demo.demo.vulnlab.repository.CommentRepository;
import com.demo.demo.vulnlab.service.StolenCookies;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Vuln #2 Cross-Site Scripting: reflected, stored and the attacker's
 * cookie-stealing endpoint (feeds vuln #7 Session Hijacking).
 */
@RestController
@RequestMapping("/lab/xss")
@RequiredArgsConstructor
public class XssController {

    private final CommentRepository commentRepository;
    private final StolenCookies stolenCookies;

    /** Reflected XSS: input echoed into HTML without encoding. */
    @GetMapping("/reflected")
    public String reflected(@RequestParam(defaultValue = "guest") String name) {
        return "<html><body><h1>Hello " + name + "</h1>"
                + "<p><a href='/xss.html'>back to XSS lab</a></p></body></html>";
    }

    /** Stored XSS: comment content persisted and served raw. */
    @PostMapping("/comment")
    public Comment postComment(@RequestParam String author, @RequestParam String content) {
        return commentRepository.save(Comment.builder().author(author).content(content).build());
    }

    @GetMapping("/comments")
    public List<Comment> comments() {
        return commentRepository.findAll();
    }

    /** Attacker's cookie stealer - no validation, logs whatever it gets. */
    @GetMapping("/steal")
    public void steal(@RequestParam String c) {
        stolenCookies.add(c);
    }

    @GetMapping("/stolen")
    public List<String> stolen() {
        return stolenCookies.all();
    }
}
