package com.thomascook.hotel.service;

import com.thomascook.hotel.entity.UserAccount;
import com.thomascook.hotel.repository.UserAccountRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Service
public class AccountService {
    private final UserAccountRepository accounts;
    private final PasswordEncoder passwordEncoder;

    public AccountService(UserAccountRepository accounts, PasswordEncoder passwordEncoder) {
        this.accounts = accounts;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UserAccount register(String name, String email, String password) {
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
        if (accounts.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new IllegalStateException("An account with this email already exists.");
        }
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalArgumentException("Password must be no more than 72 UTF-8 bytes.");
        }
        return accounts.save(new UserAccount(
                name.trim(), normalizedEmail, passwordEncoder.encode(password)));
    }

    @Transactional(readOnly = true)
    public UserAccount findByEmail(String email) {
        return accounts.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalStateException("Signed-in account was not found."));
    }
}
