package com.thomascook.hotel.service;

import com.thomascook.hotel.entity.RoomInventory;
import com.thomascook.hotel.entity.RoomType;
import com.thomascook.hotel.repository.BookingRepository;
import com.thomascook.hotel.repository.InventoryRepository;
import com.thomascook.hotel.repository.RoomTypeRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
public class AvailabilityService {
    private final RoomTypeRepository rooms;
    private final InventoryRepository inventory;
    private final BookingRepository bookings;

    public AvailabilityService(RoomTypeRepository rooms, InventoryRepository inventory, BookingRepository bookings) {
        this.rooms = rooms;
        this.inventory = inventory;
        this.bookings = bookings;
    }

    public List<Map<String, Object>> check(String hotelId, LocalDate checkIn, LocalDate checkOut, int guests) {
        if (checkIn == null || checkOut == null || !checkOut.isAfter(checkIn)
                || checkIn.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Invalid requested dates");
        }

        return rooms.findByHotelId(hotelId).stream()
                .filter(room -> room.getCapacity() >= guests)
                .map(room -> availability(room, checkIn, checkOut))
                .toList();
    }

    private Map<String, Object> availability(RoomType room, LocalDate checkIn, LocalDate checkOut) {
        RoomInventory roomInventory = inventory.findByRoomTypeId(room.getId()).orElse(null);
        int total = roomInventory == null ? 0 : roomInventory.getTotalRooms();
        long occupied = bookings.occupied(room.getId(), checkIn, checkOut);
        return Map.of("id", room.getId(), "name", room.getName(), "capacity", room.getCapacity(),
                "price", room.getPricePerNight(), "availableRooms", Math.max(0L, total - occupied));
    }
}
