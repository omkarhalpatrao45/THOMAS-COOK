package com.thomascook.hotel.repository;
import com.thomascook.hotel.entity.RoomType; import org.springframework.data.jpa.repository.JpaRepository; import java.util.List;
public interface RoomTypeRepository extends JpaRepository<RoomType,String> { List<RoomType> findByHotelId(String hotelId); }
