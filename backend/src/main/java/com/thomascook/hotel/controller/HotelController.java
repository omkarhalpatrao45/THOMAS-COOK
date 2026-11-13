package com.thomascook.hotel.controller;

import com.thomascook.hotel.entity.Hotel;
import com.thomascook.hotel.repository.HotelRepository;
import com.thomascook.hotel.repository.RoomTypeRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Objects;

@RestController
@RequestMapping("/api/hotels")
public class HotelController {

    private final HotelRepository hotels;
    private final RoomTypeRepository rooms;

    public HotelController(HotelRepository h, RoomTypeRepository r) {
        hotels = h; rooms = r;
    }

    @GetMapping
    public List<HotelDto> all() {
        return hotels.findAll().stream().map(this::dto).toList();
    }

    @GetMapping("/search")
    public List<HotelDto> search(
            @RequestParam(required = false) String destination,
            @RequestParam(required = false) String location) {
        String q = destination != null ? destination : location;
        List<Hotel> found = (q == null || q.isBlank())
                ? hotels.findAll()
                : hotels.findByLocationContainingIgnoreCaseOrNameContainingIgnoreCase(q, q);
        return found.stream().map(this::dto).toList();
    }

    @GetMapping("/{id}")
    public HotelDto one(@PathVariable String id) {
        String requiredId = Objects.requireNonNull(id, "hotel id is required");
        return dto(hotels.findById(requiredId)
                .orElseThrow(() -> new NoSuchElementException("Hotel not found")));
    }

    private HotelDto dto(Hotel h) {
        String hotelId = h.getId();
        List<RoomDto> roomDtos = rooms.findByHotelId(hotelId).stream()
                .map(r -> new RoomDto(
                        r.getId(), r.getName(), r.getDescription(),
                        r.getCapacity(), r.getPricePerNight(), r.getImageUrl()))
                .toList();
        return new HotelDto(
                hotelId, h.getName(), h.getLocation(), h.getDescription(),
                h.getRating(), h.getReviews(), h.getImageUrl(),
                h.getCategory(), h.getAmenities(), roomDtos);
    }

    public record HotelDto(
            String id, String name, String location, String description,
            double rating, int reviews, String image, String category,
            List<String> amenities, List<RoomDto> rooms) {}

    public record RoomDto(
            String id, String name, String description,
            int capacity, BigDecimal price, String image) {}
}
