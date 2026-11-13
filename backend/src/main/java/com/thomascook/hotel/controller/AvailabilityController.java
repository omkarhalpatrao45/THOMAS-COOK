package com.thomascook.hotel.controller;

import com.thomascook.hotel.entity.RoomInventory;
import com.thomascook.hotel.entity.RoomType;
import com.thomascook.hotel.repository.BookingRepository;
import com.thomascook.hotel.repository.InventoryRepository;
import com.thomascook.hotel.repository.RoomTypeRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/availability")
public class AvailabilityController {

    private final RoomTypeRepository rooms;
    private final InventoryRepository inventory;
    private final BookingRepository bookings;

    public AvailabilityController(RoomTypeRepository r, InventoryRepository i, BookingRepository b) {
        rooms = r; inventory = i; bookings = b;
    }

    @GetMapping("/{hotelId}")
    public List<Map<String, Object>> check(
            @PathVariable String hotelId,
            @RequestParam LocalDate checkIn,
            @RequestParam LocalDate checkOut,
            @RequestParam(defaultValue = "1") int guests) {

        if (!checkOut.isAfter(checkIn) || checkIn.isBefore(LocalDate.now()))
            throw new IllegalArgumentException("Invalid requested dates");

        List<Map<String, Object>> result = new ArrayList<>();

        for (RoomType room : rooms.findByHotelId(hotelId)) {
            if (room.getCapacity() < guests) continue;

            Optional<RoomInventory> invOpt = inventory.findByRoomTypeId(room.getId());
            int total = invOpt.isPresent() ? invOpt.get().getTotalRooms() : 0;
            long occupied = bookings.occupied(room.getId(), checkIn, checkOut);
            long available = Math.max(0L, total - occupied);

            Map<String, Object> entry = new HashMap<>();
            entry.put("id",             room.getId());
            entry.put("name",           room.getName());
            entry.put("capacity",       room.getCapacity());
            entry.put("price",          room.getPricePerNight());
            entry.put("availableRooms", available);
            result.add(entry);
        }

        return result;
    }
}
