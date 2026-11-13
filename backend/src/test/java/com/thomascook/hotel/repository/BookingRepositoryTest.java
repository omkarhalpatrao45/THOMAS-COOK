package com.thomascook.hotel.repository;
import com.thomascook.hotel.entity.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest(properties = {
    "spring.flyway.enabled=false",
    "spring.jpa.hibernate.ddl-auto=create-drop"
})
class BookingRepositoryTest {

    @Autowired HotelRepository hotels;
    @Autowired RoomTypeRepository rooms;
    @Autowired InventoryRepository inventory;
    @Autowired GuestRepository guests;
    @Autowired BookingRepository bookings;

    Hotel savedHotel() {
        return hotels.save(new Hotel("h1", "Hotel", "Goa", "Desc", 4.5, 10, "", "Beach", List.of()));
    }

    RoomType savedRoom(Hotel h) {
        RoomType r = rooms.save(new RoomType("h1-r1", h, "Deluxe", "Room", 2, new BigDecimal("1000"), ""));
        inventory.save(new RoomInventory(r, 2));
        return r;
    }

    Guest savedGuest() {
        return guests.save(new Guest("Asha", "a@example.com", "9999999999"));
    }

    Booking makeBooking(String ref, Guest g, Hotel h, RoomType r, LocalDate in, LocalDate out) {
        return bookings.save(new Booking(ref, g, h, r, in, out, 2,
            new BigDecimal("2000"), new BigDecimal("240"), new BigDecimal("2240")));
    }

    // ── overlap query ────────────────────────────────────────────────────────

    @Test
    void overlapQueryCountsActiveBookingsAndIgnoresTouchingDates() {
        Hotel h = savedHotel();
        RoomType r = savedRoom(h);
        Guest g = savedGuest();
        LocalDate d = LocalDate.now().plusDays(20);
        makeBooking("TC1", g, h, r, d, d.plusDays(2));

        // overlapping range
        assertEquals(1, bookings.occupied(r.getId(), d.plusDays(1), d.plusDays(3)));
        // touching (checkout == next checkin) — must NOT overlap
        assertEquals(0, bookings.occupied(r.getId(), d.plusDays(2), d.plusDays(4)));
    }

    @Test
    void cancelledBookingIsNotCountedAsOccupied() {
        Hotel h = savedHotel();
        RoomType r = savedRoom(h);
        Guest g = savedGuest();
        LocalDate d = LocalDate.now().plusDays(30);
        Booking b = makeBooking("TC2", g, h, r, d, d.plusDays(3));

        assertEquals(1, bookings.occupied(r.getId(), d, d.plusDays(3)));

        b.cancel();
        bookings.save(b);

        assertEquals(0, bookings.occupied(r.getId(), d, d.plusDays(3)));
    }

    @Test
    void occupiedCountReflectsMultipleOverlappingBookings() {
        Hotel h = savedHotel();
        RoomType r = savedRoom(h);
        Guest g = savedGuest();
        LocalDate d = LocalDate.now().plusDays(40);
        makeBooking("TC3", g, h, r, d, d.plusDays(2));
        makeBooking("TC4", g, h, r, d, d.plusDays(2));

        assertEquals(2, bookings.occupied(r.getId(), d, d.plusDays(2)));
    }

    @Test
    void nonOverlappingBookingIsNotCounted() {
        Hotel h = savedHotel();
        RoomType r = savedRoom(h);
        Guest g = savedGuest();
        LocalDate d = LocalDate.now().plusDays(50);
        makeBooking("TC5", g, h, r, d, d.plusDays(2));

        // completely separate range
        assertEquals(0, bookings.occupied(r.getId(), d.plusDays(5), d.plusDays(7)));
    }
}
