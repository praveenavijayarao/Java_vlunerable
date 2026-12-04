package com.demo.demo.vulnlab.controller;

import com.demo.demo.vulnlab.entity.BankAccount;
import com.demo.demo.vulnlab.entity.Product;
import com.demo.demo.vulnlab.repository.BankAccountRepository;
import com.demo.demo.vulnlab.repository.ProductRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.concurrent.ConcurrentHashMap;
import java.util.Map;

/**
 * Vuln #24 Race Conditions and Vuln #25 Business Logic Flaws.
 */
@RestController
@RequestMapping("/lab/logic")
@RequiredArgsConstructor
public class BusinessLogicController {

    private final BankAccountRepository bankAccountRepository;
    private final ProductRepository productRepository;

    /** Coupons tracked in memory, checked and marked in separate steps. */
    private final Map<String, Boolean> couponUsed = new ConcurrentHashMap<>();

    // ---- RACE CONDITION ----

    /**
     * Classic check-then-act race: balance is read, THEN we sleep,
     * THEN we check the balance again. Two simultaneous requests both
     * pass the check and both spend the money.
     */
    @GetMapping("/race/transfer")
    public String raceTransfer(@RequestParam String from,
                               @RequestParam String to,
                               @RequestParam double amount) throws Exception {
        BankAccount source = bankAccountRepository.findByOwner(from);
        if (source == null) {
            return "No account named '" + from + "'";
        }

        double balance = source.getBalance();
        Thread.sleep(3000); // widen the race window

        if (balance >= amount) {
            source.setBalance(balance - amount);
            bankAccountRepository.save(source);

            BankAccount target = bankAccountRepository.findByOwner(to);
            if (target != null) {
                target.setBalance(target.getBalance() + amount);
                bankAccountRepository.save(target);
            }
            return "Transferred " + amount + " from " + from + " to " + to
                    + " (new balance: " + (balance - amount) + ")";
        }
        return "Insufficient funds (" + balance + " < " + amount + ")";
    }

    @GetMapping("/race/reset")
    public String reset() {
        BankAccount victim = bankAccountRepository.findByOwner("victim");
        victim.setBalance(1000.0);
        bankAccountRepository.save(victim);

        BankAccount attacker = bankAccountRepository.findByOwner("attacker");
        attacker.setBalance(100.0);
        bankAccountRepository.save(attacker);
        return "Balances reset: victim=1000, attacker=100";
    }

    @GetMapping("/race/balances")
    public String balances() {
        BankAccount victim = bankAccountRepository.findByOwner("victim");
        BankAccount attacker = bankAccountRepository.findByOwner("attacker");
        return "victim=" + (victim != null ? victim.getBalance() : "?")
                + " attacker=" + (attacker != null ? attacker.getBalance() : "?");
    }

    // ---- BUSINESS LOGIC FLAWS ----

    /** Coupon checked and marked with a delay in between -> reuse it. */
    @GetMapping("/coupon")
    public String coupon(@RequestParam String code, @RequestParam double price) throws Exception {
        Thread.sleep(1500); // TOCTOU window: fire two requests at once
        if (Boolean.TRUE.equals(couponUsed.get(code))) {
            return "Coupon '" + code + "' already used";
        }
        couponUsed.put(code, true);
        return "Coupon '" + code + "' applied: " + price + " -> " + (price * 0.5);
    }

    /** Negative quantity is accepted -> negative total (credits the attacker). */
    @GetMapping("/order")
    public String order(@RequestParam Long productId, @RequestParam int qty) {
        Product product = productRepository.findById(productId).orElse(null);
        if (product == null) {
            return "Unknown product";
        }
        double total = product.getPrice() * qty;
        String note = total < 0
                ? " (NEGATIVE TOTAL - the shop pays YOU!)"
                : "";
        return "Order: " + qty + " x " + product.getName() + " = " + total + note;
    }

    /** Refund approved with no purchase verification. */
    @GetMapping("/refund")
    public String refund(@RequestParam String orderId, @RequestParam double amount) {
        return "Refund of " + amount + " for order '" + orderId
                + "' approved (no check that the order was ever paid!)";
    }
}
