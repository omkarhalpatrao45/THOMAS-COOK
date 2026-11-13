package com.thomascook.hotel.entity;
import jakarta.persistence.*;
@Entity @Table(name="room_inventory",uniqueConstraints=@UniqueConstraint(columnNames="room_type_id")) public class RoomInventory {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @OneToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="room_type_id",nullable=false) private RoomType roomType;
 @Column(nullable=false) private int totalRooms; protected RoomInventory(){}
 public RoomInventory(RoomType roomType,int totalRooms){this.roomType=roomType;this.totalRooms=totalRooms;}
 public Long getId(){return id;} public RoomType getRoomType(){return roomType;} public int getTotalRooms(){return totalRooms;}
}
