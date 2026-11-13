package com.thomascook.hotel.repository;
import com.thomascook.hotel.entity.Guest; import org.springframework.data.jpa.repository.JpaRepository;
public interface GuestRepository extends JpaRepository<Guest,Long> {}
