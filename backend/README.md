# Thomas Cook Hotel Booking API

Spring Boot 3.5, Java 25, Maven and MySQL backend for the React portal in `../frontend`. It exposes hotel search and details, room availability, price estimates, booking creation, retrieval and cancellation. Swagger UI is at `http://localhost:8080/swagger-ui.html`.

## Run locally

1. Install Java 25 and MySQL 8. Create the database: `CREATE DATABASE thomas_cook_hotels;`.
2. Copy `.env.example` values into your shell or IDE run configuration. Set `DB_PASSWORD` and any other local values there; do not commit secrets. `application.properties` reads environment variables directly (Spring does not load `.env` files automatically).
3. From this folder run `mvn spring-boot:run`. Flyway applies versioned SQL migrations from `src/main/resources/db/migration`; Hibernate validates the resulting schema. Development sample data loads when the hotel table is empty.
4. Start the React app in `../frontend` using `npm install` then `npm run dev`. `.env.development` configures its API paths.

The initial migration, `V1__create_hotel_booking_schema.sql`, creates the hotel, room, inventory, guest, booking, and amenity tables with their foreign keys and indexes. `V2` adds user accounts; `V3` associates new bookings with the signed-in account. Existing non-empty schemas are baselined at version 1 by default, so the initial create migration is not replayed against existing tables. Keep `DDL_AUTO=validate` in normal use.

## Verify the database

```sql
SELECT installed_rank, version, description, success FROM flyway_schema_history;
SHOW TABLES;
SELECT h.id, h.name, rt.id AS room_type_id, rt.name AS room_type,
       ri.total_rooms, rt.price_per_night
FROM hotels h
JOIN room_types rt ON rt.hotel_id = h.id
JOIN room_inventory ri ON ri.room_type_id = rt.id
ORDER BY h.id, rt.id;
```

## API

- `GET /api/hotels?` and `GET /api/hotels/search?destination=Goa` (also accepts `location`); `GET /api/hotels/{id}`.
- `GET /api/availability/{hotelId}?checkIn=2027-01-10&checkOut=2027-01-12&guests=2` returns eligible room types and remaining inventory.
- `POST /api/bookings/price-estimate?roomId=h1-r1&checkIn=2027-01-10&checkOut=2027-01-12&guests=2&rooms=1` returns price per night, nights, rooms, subtotal, taxes and total.
- `POST /api/bookings` body: `{"hotelId":"h1","roomId":"h1-r1","guest":{"name":"Asha Rao","email":"asha@example.com","phone":"+91 98765 43210"},"checkIn":"2027-01-10","checkOut":"2027-01-12","guests":2,"rooms":1}`. `rooms` defaults to 1 if omitted.
- `GET /api/bookings/{reference}`, `GET /api/bookings/id/{id}`, `GET /api/bookings/mine`, `PATCH /api/bookings/{reference}/cancel`. These require a signed-in account and only expose reservations linked to that account. POST cancellation is also supported for the current frontend.
- `GET /api/auth/csrf`, `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, and `POST /api/auth/logout` provide email/password account sessions. Registration requires a 12-character password. The frontend stores the session in a secure HTTP-only cookie and sends CSRF tokens for state-changing requests.
- Errors return JSON with `timestamp`, `status`, `error`, and `message`.

Import `postman/Thomas-Cook-Hotels.postman_collection.json` into Postman. It includes search, hotel detail, availability, pricing, booking, retrieval, and cancellation requests. Swagger provides interactive OpenAPI docs.

Booking requests lock the room inventory row inside a transaction before checking all overlapping confirmed reservations. Date intervals are half-open (`existing.checkIn < requested.checkOut && existing.checkOut > requested.checkIn`); cancellation changes status, releasing inventory. Price is calculated server side with configurable `TAX_RATE` (12% default). Booking creation and reservation management require an account session; booking lookups by reference and email remain available. Existing guest reservations are left unlinked rather than claimed based on an unverified email address.

## Notes

The existing UI keeps static hotel and room cards. Its IDs `h1` through `h6` align with the sample hotels; the current `r1`/`r2` booking form IDs are accepted as aliases within the selected hotel. Hotel and availability responses return concrete room IDs (`h1-r1`, etc.) for clients that use live data. Hotel response fields expose `image`, and room response fields expose `price` and `image` for easier mapping to the present UI.

## Build and test

Run `mvn test` and `mvn package`. MySQL integration tests require a configured database; H2 is included for test scope.
