package com.thomascook.hotel.entity;
import jakarta.persistence.*; import java.math.BigDecimal; import java.time.*;
import java.util.ArrayList; import java.util.List;
@Entity @Table(name="bookings",indexes=@Index(name="idx_booking_dates",columnList="check_in,check_out")) public class Booking {
 public enum Status { CONFIRMED,CANCELLED }
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id; @Column(nullable=false,unique=true,length=24) private String reference;
 @ManyToOne(optional=false,fetch=FetchType.LAZY) private Guest guest; @ManyToOne(optional=false,fetch=FetchType.LAZY) private Hotel hotel; @ManyToOne(optional=false,fetch=FetchType.LAZY) private RoomType roomType;
 @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="account_id") private UserAccount account;
 @Column(name="check_in",nullable=false) private LocalDate checkIn; @Column(name="check_out",nullable=false) private LocalDate checkOut; @Column(nullable=false) private int guests; @Column(nullable=false) private int rooms=1;
 @Column(nullable=false,precision=12,scale=2) private BigDecimal subtotal; @Column(nullable=false,precision=12,scale=2) private BigDecimal taxes; @Column(nullable=false,precision=12,scale=2) private BigDecimal total;
 @Enumerated(EnumType.STRING) @Column(nullable=false) private Status status=Status.CONFIRMED; @Column(nullable=false,updatable=false) private Instant createdAt=Instant.now(); @Column(nullable=false) private Instant updatedAt=Instant.now();
 @OneToMany(mappedBy="booking",cascade=CascadeType.ALL,orphanRemoval=true) private List<BookingRoom> bookingRooms=new ArrayList<>();
 protected Booking(){}
 public Booking(String ref,Guest guest,Hotel hotel,RoomType room,LocalDate in,LocalDate out,int guests,int rooms,BigDecimal sub,BigDecimal tax,BigDecimal total){this.reference=ref;this.guest=guest;this.hotel=hotel;this.roomType=room;this.checkIn=in;this.checkOut=out;this.guests=guests;this.rooms=rooms;this.subtotal=sub;this.taxes=tax;this.total=total;}
 public Booking(String ref,UserAccount account,Guest guest,Hotel hotel,RoomType room,LocalDate in,LocalDate out,int guests,int rooms,BigDecimal sub,BigDecimal tax,BigDecimal total){this(ref,guest,hotel,room,in,out,guests,rooms,sub,tax,total);this.account=account;}
 public Booking(String ref,Guest guest,Hotel hotel,RoomType room,LocalDate in,LocalDate out,int guests,BigDecimal sub,BigDecimal tax,BigDecimal total){this(ref,guest,hotel,room,in,out,guests,1,sub,tax,total);}
 public Booking(String ref,UserAccount account,Guest guest,Hotel hotel,RoomType room,LocalDate in,LocalDate out,int guests,BigDecimal sub,BigDecimal tax,BigDecimal total){this(ref,account,guest,hotel,room,in,out,guests,1,sub,tax,total);}
 public void cancel(){status=Status.CANCELLED;updatedAt=Instant.now();}
 public void addRoom(BookingRoom room){bookingRooms.add(room);}
 public Long getId(){return id;} public String getReference(){return reference;} public UserAccount getAccount(){return account;} public Guest getGuest(){return guest;} public Hotel getHotel(){return hotel;} public RoomType getRoomType(){return roomType;} public LocalDate getCheckIn(){return checkIn;} public LocalDate getCheckOut(){return checkOut;} public int getGuests(){return guests;} public int getRooms(){return rooms;} public BigDecimal getSubtotal(){return subtotal;} public BigDecimal getTaxes(){return taxes;} public BigDecimal getTotal(){return total;} public Status getStatus(){return status;} public Instant getCreatedAt(){return createdAt;}
}
