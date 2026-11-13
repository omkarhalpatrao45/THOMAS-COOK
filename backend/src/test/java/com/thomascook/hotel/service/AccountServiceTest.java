package com.thomascook.hotel.service;

import com.thomascook.hotel.entity.UserAccount;
import com.thomascook.hotel.repository.UserAccountRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@SuppressWarnings("null")
class AccountServiceTest {
    @Mock
    private UserAccountRepository accounts;

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder(4);

    private AccountService accountService;

    @BeforeEach
    void setUp() {
        accountService = new AccountService(accounts, passwordEncoder);
    }

    @Test
    void registerNormalizesEmailAndStoresOnlyPasswordHash() {
        when(accounts.existsByEmailIgnoreCase("alice@example.com")).thenReturn(false);
        when(accounts.save(any(UserAccount.class))).thenAnswer(invocation -> invocation.getArgument(0));

        UserAccount result = accountService.register(" Alice ", " Alice@Example.com ", "long-password-123");

        ArgumentCaptor<UserAccount> captor = ArgumentCaptor.forClass(UserAccount.class);
        verify(accounts).save(captor.capture());
        assertEquals("alice@example.com", result.getEmail());
        assertEquals("Alice", result.getName());
        assertNotEquals("long-password-123", captor.getValue().getPasswordHash());
        assertTrue(passwordEncoder.matches("long-password-123", captor.getValue().getPasswordHash()));
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(accounts.existsByEmailIgnoreCase("alice@example.com")).thenReturn(true);

        assertThrows(IllegalStateException.class,
                () -> accountService.register("Alice", "ALICE@example.com", "long-password-123"));
    }

    @Test
    void registerRejectsPasswordExceedingBcryptByteLimit() {
        when(accounts.existsByEmailIgnoreCase("alice@example.com")).thenReturn(false);

        assertThrows(IllegalArgumentException.class,
                () -> accountService.register("Alice", "alice@example.com", "é".repeat(37)));
    }
}
