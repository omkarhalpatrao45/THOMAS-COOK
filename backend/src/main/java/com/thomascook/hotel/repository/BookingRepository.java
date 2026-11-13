package com.thomascook.hotel.repository;
import com.thomascook.hotel.entity.Booking; import org.springframework.data.jpa.repository.*; import org.springframework.data.repository.query.Param; import java.time.LocalDate; import java.util.List; import java.util.Optional;
public interface BookingRepository extends JpaRepository<Booking,Long> {
 Optional<Booking> findByReferenceIgnoreCase(String reference);
 Optional<Booking> findByReferenceIgnoreCaseAndGuest_EmailIgnoreCase(String reference,String email);
 List<Booking> findAllByAccount_IdOrderByCreatedAtDesc(Long accountId);
 @Query("select coalesce(sum(b.rooms),0) from Booking b where b.roomType.id=:roomId and b.status=com.thomascook.hotel.entity.Booking$Status.CONFIRMED and b.checkIn < :out and b.checkOut > :in") long occupied(@Param("roomId") String roomId,@Param("in") LocalDate in,@Param("out") LocalDate out);
}
