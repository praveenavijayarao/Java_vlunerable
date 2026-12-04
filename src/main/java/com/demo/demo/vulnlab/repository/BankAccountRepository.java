package com.demo.demo.vulnlab.repository;

import com.demo.demo.vulnlab.entity.BankAccount;

import org.springframework.data.jpa.repository.JpaRepository;

public interface BankAccountRepository extends JpaRepository<BankAccount, Long> {

    BankAccount findByOwner(String owner);
}
