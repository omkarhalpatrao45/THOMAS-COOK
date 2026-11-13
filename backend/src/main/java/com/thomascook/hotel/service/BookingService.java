package com.thomascook.hotel.service;

import com.thomascook.hotel.dto.BookingRequest;
import com.thomascook.hotel.dto.BookingResponse;
import com.thomascook.hotel.dto.PriceBreakdown;
import com.thomascook.hotel.entity.Booking;
import com.thomascook.hotel.entity.BookingRoom;
import com.thomascook.hotel.entity.Guest;
import com.thomascook.hotel.entity.Hotel;
import com.thomascook.hotel.entity.RoomInventory;
import com.thomascook.hotel.entity.RoomType;
import com.thomascook.hotel.entity.UserAccount;
import com.thomascook.hotel.repository.BookingRepository;
import com.thomascook.hotel.repository.GuestRepository;
import com.thomascook.hotel.repository.HotelRepository;
import com.thomascook.hotel.repository.InventoryRepository;
import com.thomascook.hotel.repository.RoomTypeRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Locale;
import java.util.NoSuchElementException;
import java.util.Objects;
import java.util.UUID;

@Service
public class BookingService {
    private final HotelRepository hotels;
    private final RoomTypeRepository rooms;
    private final InventoryRepository inventory;
    private final BookingRepository bookings;
    private final GuestRepository guests;
    private final BigDecimal taxRate;

    public BookingService(
            HotelRepository hotels,
            RoomTypeRepository rooms,
            InventoryRepository inventory,
            BookingRepository bookings,
            GuestRepository guests,
            @Value("${app.tax-rate:0.12}") BigDecimal taxRate) {
        this.hotels = hotels;
        this.rooms = rooms;
        this.inventory = inventory;
        this.bookings = bookings;
        this.guests = guests;
        this.taxRate = taxRate;
    }

    public PriceBreakdown price(
            String roomId, LocalDate checkIn, LocalDate checkOut, int guestCount, int roomCount) {
        validateDates(checkIn, checkOut);
        RoomType room = rooms.findById(Objects.requireNonNull(roomId, "room id is required"))
                .orElseThrow(() -> new NoSuchElementException("Room type not found"));
        if (guestCount < 1 || guestCount > room.getCapacity() * roomCount) {
            throw new IllegalArgumentException("Guest count exceeds room capacity");
        }
        return calculate(room, checkIn, checkOut, roomCount);
    }

    @Transactional
    public BookingResponse create(BookingRequest request, UserAccount account) {
        Objects.requireNonNull(account, "account is required");
        validateDates(request.checkIn(), request.checkOut());
        Hotel hotel = hotels.findById(Objects.requireNonNull(request.hotelId(), "hotel id is required"))
                .orElseThrow(() -> new NoSuchElementException("Hotel not found"));
        RoomType room = rooms.findById(Objects.requireNonNull(request.roomId(), "room id is required"))
                .orElseThrow(() -> new NoSuchElementException("Room type not found"));
        if (!room.getHotel().getId().equals(hotel.getId())) {
            throw new IllegalArgumentException("Room type does not belong to selected hotel");
        }
        if (request.guests() > room.getCapacity() * request.rooms()) {
            throw new IllegalArgumentException("Guest count exceeds room capacity");
        }

        RoomInventory roomInventory = inventory.lockByRoomId(room.getId())
                .orElseThrow(() -> new NoSuchElementException("Room inventory not found"));
        if (roomInventory.getTotalRooms()
                - bookings.occupied(room.getId(), request.checkIn(), request.checkOut()) < request.rooms()) {
            throw new IllegalStateException("Insufficient room availability for requested dates");
        }

        PriceBreakdown price = calculate(room, request.checkIn(), request.checkOut(), request.rooms());
        BookingRequest.GuestRequest guestRequest = request.guest();
        Guest guest = guests.save(new Guest(
                guestRequest.name().trim(),
                guestRequest.email().trim().toLowerCase(Locale.ROOT),
                guestRequest.phone().trim()));
        String reference = "TC" + UUID.randomUUID().toString().replace("-", "")
                .substring(0, 12).toUpperCase(Locale.ROOT);
        Booking booking = new Booking(
                reference, account, guest, hotel, room,
                request.checkIn(), request.checkOut(), request.guests(), request.rooms(),
                price.subtotal(), price.taxes(), price.total());
        booking.addRoom(new BookingRoom(booking, room, request.rooms()));
        booking = bookings.save(booking);
        return BookingResponse.from(booking);
    }

    @Transactional(readOnly = true)
    public BookingResponse get(String reference, Long accountId) {
        Booking booking = bookings.findByReferenceIgnoreCase(reference)
                .orElseThrow(() -> new NoSuchElementException("Booking not found"));
        ensureOwnedBy(booking, accountId);
        return BookingResponse.from(booking);
    }

    @Transactional(readOnly = true)
    public BookingResponse get(Long id, Long accountId) {
        Long requiredId = Objects.requireNonNull(id, "booking id is required");
        Booking booking = bookings.findById(requiredId)
                .orElseThrow(() -> new NoSuchElementException("Booking not found"));
        ensureOwnedBy(booking, accountId);
        return BookingResponse.from(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getForAccount(Long accountId) {
        return bookings.findAllByAccount_IdOrderByCreatedAtDesc(accountId)
                .stream().map(BookingResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public BookingResponse lookup(String reference, String email) {
        return BookingResponse.from(bookings.findByReferenceIgnoreCaseAndGuest_EmailIgnoreCase(reference, email)
                .orElseThrow(() -> new NoSuchElementException("Booking not found")));
    }

    @Transactional
    public BookingResponse cancel(String reference, Long accountId) {
        Booking booking = bookings.findByReferenceIgnoreCase(reference)
                .orElseThrow(() -> new NoSuchElementException("Booking not found"));
        ensureOwnedBy(booking, accountId);
        if (booking.getStatus() == Booking.Status.CANCELLED) {
            throw new IllegalStateException("Booking is already cancelled");
        }
        booking.cancel();
        return BookingResponse.from(booking);
    }

    private void ensureOwnedBy(Booking booking, Long accountId) {
        if (booking.getAccount() == null || !booking.getAccount().getId().equals(accountId)) {
            throw new NoSuchElementException("Booking not found");
        }
    }

    private PriceBreakdown calculate(RoomType room, LocalDate checkIn, LocalDate checkOut, int roomCount) {
        long nights = ChronoUnit.DAYS.between(checkIn, checkOut);
        BigDecimal subtotal = room.getPricePerNight()
                .multiply(BigDecimal.valueOf(nights))
                .multiply(BigDecimal.valueOf(roomCount))
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal taxes = subtotal.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
        return new PriceBreakdown(room.getPricePerNight(), nights, roomCount, subtotal, taxes, subtotal.add(taxes));
    }

    private void validateDates(LocalDate checkIn, LocalDate checkOut) {
        if (checkIn == null || checkOut == null || !checkOut.isAfter(checkIn)) {
            throw new IllegalArgumentException("Check-out must be after check-in");
        }
        if (checkIn.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Check-in cannot be in the past");
        }
    }
}
