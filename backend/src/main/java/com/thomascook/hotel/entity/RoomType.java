package com.thomascook.hotel.entity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;

@Entity
@Table(name = "room_types")
public class RoomType {
    @Id
    @Column(length = 20)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "hotel_id", nullable = false)
    private Hotel hotel;

    @Column(nullable = false)
    private String name;
    private String description;

    @Column(nullable = false)
    private int capacity;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal pricePerNight;
    private String imageUrl;

    protected RoomType() {}

    public RoomType(String id, Hotel hotel, String name, String description,
                    int capacity, BigDecimal price, String imageUrl) {
        this.id = id;
        this.hotel = hotel;
        this.name = name;
        this.description = description;
        this.capacity = capacity;
        this.pricePerNight = price;
        this.imageUrl = imageUrl;
    }

    public String getId() { return id; }
    public Hotel getHotel() { return hotel; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public int getCapacity() { return capacity; }
    public BigDecimal getPricePerNight() { return pricePerNight; }
    public String getImageUrl() { return imageUrl; }
}
