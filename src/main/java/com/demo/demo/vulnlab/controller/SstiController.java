package com.demo.demo.vulnlab.controller;

import org.springframework.expression.spel.standard.SpelExpressionParser;
import org.springframework.expression.spel.support.StandardEvaluationContext;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Vuln #14 Server-Side Template Injection.
 *
 * User input is evaluated as a SpEL expression in the STANDARD
 * (unrestricted) evaluation context - arbitrary code execution.
 */
@RestController
@RequestMapping("/lab/ssti")
public class SstiController {

    @GetMapping("/eval")
    public String eval(@RequestParam String expr) {
        try {
            Object value = new SpelExpressionParser()
                    .parseExpression(expr)
                    .getValue(new StandardEvaluationContext());
            return "Result: " + value;
        } catch (Exception e) {
            return "SSTI error: " + e.getMessage();
        }
    }
}
