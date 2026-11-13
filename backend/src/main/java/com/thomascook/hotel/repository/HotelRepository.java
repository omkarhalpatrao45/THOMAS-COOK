package com.thomascook.hotel.repository;
import com.thomascook.hotel.entity.Hotel; import org.springframework.data.jpa.repository.JpaRepository; import java.util.List;
public interface HotelRepository extends JpaRepository<Hotel,String> { List<Hotel> findByLocationContainingIgnoreCaseOrNameContainingIgnoreCase(String location,String name); }
