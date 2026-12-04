package com.demo.demo.vulnlab.controller;

import com.demo.demo.vulnlab.gadget.ExploitGadget;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.ObjectInputStream;
import java.io.ObjectOutputStream;
import java.util.Base64;

/**
 * Vuln #33 Insecure Deserialization.
 *
 * User-supplied bytes are deserialized with a plain ObjectInputStream
 * and no validation whatsoever. The bundled ExploitGadget class runs
 * a command inside readObject().
 */
@RestController
@RequestMapping("/lab/deser")
public class DeserializationController {

    /** Deserializes the base64 payload -> executes the gadget. */
    @GetMapping("/process")
    public String process(@RequestParam String data) {
        try {
            byte[] bytes = Base64.getDecoder().decode(data);
            Object object = new ObjectInputStream(new ByteArrayInputStream(bytes)).readObject();
            return "Deserialized: " + object;
        } catch (Exception e) {
            return "Deserialization error: " + e.getMessage();
        }
    }

    /**
     * Helper that builds a payload locally (in a real attack this is done
     * offline with ysoserial + the commons-collections 3.2.1 gadget chain).
     */
    @GetMapping("/generate")
    public String generate(@RequestParam(defaultValue = "calc") String cmd) throws Exception {
        ExploitGadget gadget = new ExploitGadget(cmd);
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        try (ObjectOutputStream out = new ObjectOutputStream(buffer)) {
            out.writeObject(gadget);
        }
        return "Payload (base64):\n" + Base64.getEncoder().encodeToString(buffer.toByteArray())
                + "\n\nSend it: /lab/deser/process?data=<payload>";
    }
}
