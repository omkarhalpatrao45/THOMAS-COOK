package com.thomascook.hotel.repository;
import com.thomascook.hotel.entity.RoomInventory; import jakarta.persistence.LockModeType; import org.springframework.data.jpa.repository.*; import org.springframework.data.repository.query.Param; import java.util.Optional;
public interface InventoryRepository extends JpaRepository<RoomInventory,Long> {
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select i from RoomInventory i where i.roomType.id=:roomId")
  Optional<RoomInventory> lockByRoomId(@Param("roomId") String roomId);

  @Query("select i from RoomInventory i where i.roomType.id=:roomId")
  Optional<RoomInventory> findByRoomTypeId(@Param("roomId") String roomId);
}
