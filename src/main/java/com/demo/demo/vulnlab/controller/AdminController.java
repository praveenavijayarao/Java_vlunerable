package com.demo.demo.vulnlab.controller;

import com.demo.demo.vulnlab.entity.VulnUser;
import com.demo.demo.vulnlab.repository.VulnUserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Vuln #36 Exposed Admin Panel.
 *
 * A full admin panel (view all passwords, delete any user) that is
 * reachable without ANY authentication.
 */
@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

    private final VulnUserRepository userRepository;

    @GetMapping
    public String panel() {
        StringBuilder html = new StringBuilder(
                "<html><body><h2>User Administration</h2>"
                + "<table border='1'><tr><th>id</th><th>username</th><th>password</th>"
                + "<th>role</th><th>secretNote</th><th>action</th></tr>");
        for (VulnUser user : userRepository.findAll()) {
            html.append("<tr><td>").append(user.getId())
                    .append("</td><td>").append(user.getUsername())
                    .append("</td><td>").append(user.getPassword())
                    .append("</td><td>").append(user.getRole())
                    .append("</td><td>").append(user.getSecretNote())
                    .append("</td><td><a href='/admin/delete?id=").append(user.getId())
                    .append("'>DELETE</a></td></tr>");
        }
        return html.append("</table><p><a href='/'>back to home</a></p></body></html>").toString();
    }

    @GetMapping("/delete")
    public String delete(@RequestParam Long id) {
        userRepository.deleteById(id);
        return "Deleted user " + id + " - <a href='/admin'>back to admin panel</a>";
    }
}
