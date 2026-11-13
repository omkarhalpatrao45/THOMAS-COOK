package com.thomascook.hotel.service;
import com.thomascook.hotel.entity.*;
import com.thomascook.hotel.repository.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
@ExtendWith(MockitoExtension.class) class BookingServiceTest {
 @Mock HotelRepository hotels; @Mock RoomTypeRepository rooms; @Mock InventoryRepository inventory; @Mock BookingRepository bookings; @Mock GuestRepository guests; BookingService service;
 @BeforeEach void setup(){service=new BookingService(hotels,rooms,inventory,bookings,guests,new BigDecimal("0.12"));}
 RoomType room(){Hotel h=new Hotel("h1","Hotel","Goa","Desc",4.8,20,"","Beach",List.of());return new RoomType("h1-r1",h,"Deluxe","Room",2,new BigDecimal("1000.00"),"");}
 @Test void priceIncludesNightCountTaxAndRoomCount(){RoomType room=room();when(rooms.findById("h1-r1")).thenReturn(Optional.of(room));var p=service.price("h1-r1",LocalDate.now().plusDays(4),LocalDate.now().plusDays(7),2,2);assertEquals(3,p.nights());assertEquals(new BigDecimal("6000.00"),p.subtotal());assertEquals(new BigDecimal("720.00"),p.taxes());assertEquals(new BigDecimal("6720.00"),p.total());}
 @Test void rejectsCheckoutNotAfterCheckin(){assertThrows(IllegalArgumentException.class,()->service.price("h1-r1",LocalDate.now().plusDays(2),LocalDate.now().plusDays(2),1,1));}
 @Test void rejectsGuestCountOverCapacity(){RoomType room=room();when(rooms.findById("h1-r1")).thenReturn(Optional.of(room));assertThrows(IllegalArgumentException.class,()->service.price("h1-r1",LocalDate.now().plusDays(2),LocalDate.now().plusDays(3),3,1));}
 @Test void bookingCanOnlyBeRetrievedByItsOwningAccount(){RoomType room=room();UserAccount account=mock(UserAccount.class);when(account.getId()).thenReturn(7L);LocalDate in=LocalDate.now().plusDays(3);Booking booking=new Booking("TC123456789012",account,new Guest("Alice","alice@example.com","123"),room.getHotel(),room,in,in.plusDays(2),1,new BigDecimal("2000.00"),new BigDecimal("240.00"),new BigDecimal("2240.00"));when(bookings.findByReferenceIgnoreCase("TC123456789012")).thenReturn(Optional.of(booking));assertThrows(NoSuchElementException.class,()->service.get("TC123456789012",8L));assertEquals("TC123456789012",service.get("TC123456789012",7L).reference());}
}
