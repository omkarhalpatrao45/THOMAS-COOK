package com.thomascook.hotel.dto;
import com.thomascook.hotel.entity.Booking; import java.math.BigDecimal; import java.time.*;
public record BookingResponse(Long id,String reference,String status,GuestDto guest,HotelDto hotel,RoomDto room,LocalDate checkIn,LocalDate checkOut,int guests,int rooms,BigDecimal subtotal,BigDecimal taxes,BigDecimal total,Instant createdAt) {
 public record GuestDto(String name,String email,String phone){} public record HotelDto(String id,String name,String location,String image){} public record RoomDto(String id,String name,int capacity,BigDecimal pricePerNight){}
 public static BookingResponse from(Booking b){return new BookingResponse(b.getId(),b.getReference(),b.getStatus().name(),new GuestDto(b.getGuest().getName(),b.getGuest().getEmail(),b.getGuest().getPhone()),new HotelDto(b.getHotel().getId(),b.getHotel().getName(),b.getHotel().getLocation(),b.getHotel().getImageUrl()),new RoomDto(b.getRoomType().getId(),b.getRoomType().getName(),b.getRoomType().getCapacity(),b.getRoomType().getPricePerNight()),b.getCheckIn(),b.getCheckOut(),b.getGuests(),b.getRooms(),b.getSubtotal(),b.getTaxes(),b.getTotal(),b.getCreatedAt());}
}
