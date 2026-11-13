package com.thomascook.hotel.controller;

import com.thomascook.hotel.dto.BookingRequest;
import com.thomascook.hotel.dto.BookingResponse;
import com.thomascook.hotel.dto.PriceBreakdown;
import com.thomascook.hotel.service.AccountService;
import com.thomascook.hotel.service.BookingService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@Validated
public class BookingController {
    private final BookingService service;
    private final AccountService accounts;

    public BookingController(BookingService service, AccountService accounts) {
        this.service = service;
        this.accounts = accounts;
    }

    @PostMapping
    public BookingResponse create(
            @Valid @RequestBody BookingRequest request,
            Authentication authentication) {
        if (!request.guest().email().equalsIgnoreCase(authentication.getName())) {
            throw new IllegalArgumentException("Booking email must match the signed-in account.");
        }
        return service.create(request, accounts.findByEmail(authentication.getName()));
    }

    @PostMapping("/price-estimate")
    public PriceBreakdown price(
            @RequestParam String roomId,
            @RequestParam LocalDate checkIn,
            @RequestParam LocalDate checkOut,
            @RequestParam(defaultValue = "1") @Min(1) int guests,
            @RequestParam(defaultValue = "1") @Min(1) @Max(10) int rooms) {
        return service.price(roomId, checkIn, checkOut, guests, rooms);
    }

    @GetMapping("/mine")
    public List<BookingResponse> mine(Authentication authentication) {
        return service.getForAccount(accounts.findByEmail(authentication.getName()).getId());
    }

    @GetMapping("/{reference}")
    public BookingResponse get(
            @PathVariable String reference,
            Authentication authentication) {
        return service.get(reference, accounts.findByEmail(authentication.getName()).getId());
    }

    @GetMapping("/id/{id}")
    public BookingResponse get(
            @PathVariable Long id,
            Authentication authentication) {
        return service.get(id, accounts.findByEmail(authentication.getName()).getId());
    }

    @PostMapping("/lookup")
    public BookingResponse lookup(
            @RequestParam @NotBlank String reference,
            @RequestParam @NotBlank @Email String email) {
        return service.lookup(reference, email);
    }

    @PatchMapping("/{reference}/cancel")
    public BookingResponse cancel(
            @PathVariable String reference,
            Authentication authentication) {
        return service.cancel(reference, accounts.findByEmail(authentication.getName()).getId());
    }

    @PostMapping("/{reference}/cancel")
    public Map<String, Object> cancelPost(
            @PathVariable String reference,
            Authentication authentication) {
        BookingResponse booking = service.cancel(
                reference, accounts.findByEmail(authentication.getName()).getId());
        return Map.of("booking", booking, "status", booking.status());
    }
}
