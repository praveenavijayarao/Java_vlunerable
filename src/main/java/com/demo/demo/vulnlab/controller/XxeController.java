package com.demo.demo.vulnlab.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.w3c.dom.Document;
import org.xml.sax.InputSource;

import javax.xml.parsers.DocumentBuilderFactory;

import java.io.StringReader;

/**
 * Vuln #13 XML External Entity.
 *
 * The XML parser explicitly re-enables DTDs and external entities,
 * so an attacker can read local files / hit internal hosts via the
 * injected entity.
 */
@RestController
@RequestMapping("/lab/xxe")
public class XxeController {

    @PostMapping(value = "/parse", consumes = "application/xml", produces = "text/plain")
    public String parse(@RequestBody String xml) throws Exception {
        DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
        try {
            factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", false);
            factory.setFeature("http://xml.org/sax/features/external-general-entities", true);
            factory.setFeature("http://xml.org/sax/features/external-parameter-entities", true);
        } catch (Exception ignored) {
            // feature unavailable -> parser keeps its defaults
        }
        factory.setExpandEntityReferences(true);

        Document doc = factory.newDocumentBuilder().parse(new InputSource(new StringReader(xml)));
        return doc.getDocumentElement().getTextContent();
    }
}
