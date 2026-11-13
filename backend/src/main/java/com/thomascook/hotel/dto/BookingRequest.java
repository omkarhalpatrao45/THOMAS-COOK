package com.thomascook.hotel.dto;
import jakarta.validation.Valid; import jakarta.validation.constraints.*; import java.time.LocalDate;
public record BookingRequest(@NotBlank String hotelId,@NotBlank String roomId,@NotNull @Valid GuestRequest guest,@NotNull LocalDate checkIn,@NotNull LocalDate checkOut,@Min(1) int guests,@Min(1) @Max(10) int rooms) { public int roomCount(){return rooms==0?1:rooms;} public record GuestRequest(@NotBlank @Size(max=120) String name,@NotBlank @Email String email,@NotBlank @Size(max=30) String phone){} }
