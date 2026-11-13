package com.thomascook.hotel.entity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "booking_rooms", uniqueConstraints = @UniqueConstraint(
        name = "uk_booking_room", columnNames = {"booking_id", "room_type_id"}))
public class BookingRoom {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "room_type_id", nullable = false)
    private RoomType roomType;

    @Column(nullable = false)
    private int quantity;

    protected BookingRoom() {}

    public BookingRoom(Booking booking, RoomType roomType, int quantity) {
        this.booking = booking;
        this.roomType = roomType;
        this.quantity = quantity;
    }

    public Long getId() { return id; }
    public Booking getBooking() { return booking; }
    public RoomType getRoomType() { return roomType; }
    public int getQuantity() { return quantity; }
}
