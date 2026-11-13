package com.thomascook.hotel.entity;
import jakarta.persistence.*;
import java.util.List;
@Entity @Table(name="hotels",indexes=@Index(name="idx_hotel_location",columnList="location"))
public class Hotel {
 @Id @Column(length=20) private String id;
 @Column(nullable=false) private String name;
 @Column(nullable=false) private String location;
 @Column(length=2000) private String description;
 private double rating; private int reviews; private String imageUrl; private String category;
 @ElementCollection(fetch=FetchType.EAGER) @CollectionTable(name="hotel_amenities",joinColumns=@JoinColumn(name="hotel_id")) @Column(name="amenity") private List<String> amenities;
 @OneToMany(mappedBy="hotel",cascade=CascadeType.ALL,orphanRemoval=true) private List<RoomType> roomTypes;
 protected Hotel(){}
 public Hotel(String id,String name,String location,String description,double rating,int reviews,String imageUrl,String category,List<String> amenities){this.id=id;this.name=name;this.location=location;this.description=description;this.rating=rating;this.reviews=reviews;this.imageUrl=imageUrl;this.category=category;this.amenities=amenities;}
 public String getId(){return id;} public String getName(){return name;} public String getLocation(){return location;} public String getDescription(){return description;} public double getRating(){return rating;} public int getReviews(){return reviews;} public String getImageUrl(){return imageUrl;} public String getCategory(){return category;} public List<String> getAmenities(){return amenities;} public List<RoomType> getRoomTypes(){return roomTypes;}
}
