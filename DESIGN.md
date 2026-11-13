# Design Document — Thomas Cook Hotel Booking Portal

---

## 1. Architecture

The application follows a standard three-tier architecture.

```
Browser (React + Vite)
        │  HTTP/JSON  (CORS allowed from localhost:5173)
        ▼
Spring Boot REST API  (localhost:8080)
        │  Spring Data JPA / Hibernate
        ▼
MySQL 8 Database  (thomas_cook_hotels)
```

### Frontend
React handles all UI rendering and routing. It never calculates a final booking amount — it calls the backend price-estimate endpoint and displays the returned figures. All form validation on the frontend is a usability convenience; the backend re-validates every request independently.

### Backend
Spring Boot exposes a stateless REST API. The layered structure is:

```
Controller  →  Service  →  Repository  →  Database
```

- Controllers parse HTTP requests, delegate to services, and return HTTP responses.
- Services contain all business logic (date validation, price calculation, availability checks, cancellation rules).
- Repositories are Spring Data JPA interfaces. Custom JPQL queries are used where needed.
- DTOs (records) define the exact shape of request and response bodies. Entities are never exposed directly.

### Database
MySQL stores all persistent state. Hibernate manages the schema. No raw SQL is written by the application — all queries go through JPA/JPQL.

---

## 2. Database design

### Tables

**hotels**
| Column | Type | Notes |
|---|---|---|
| id | VARCHAR(20) PK | e.g. `h1`, `h2` |
| name | VARCHAR NOT NULL | |
| location | VARCHAR NOT NULL | Indexed for search |
| description | VARCHAR(2000) | |
| rating | DOUBLE | |
| reviews | INT | |
| image_url | VARCHAR | |
| category | VARCHAR | Luxury, Beach, Heritage, etc. |

**hotel_amenities** (element collection)
| Column | Type |
|---|---|
| hotel_id | VARCHAR FK → hotels.id |
| amenity | VARCHAR |

**room_types**
| Column | Type | Notes |
|---|---|---|
| id | VARCHAR(20) PK | e.g. `h1-r1` |
| hotel_id | VARCHAR FK → hotels.id NOT NULL | |
| name | VARCHAR NOT NULL | |
| description | VARCHAR | |
| capacity | INT NOT NULL | Max guests per room |
| price_per_night | DECIMAL(12,2) NOT NULL | |
| image_url | VARCHAR | |

**room_inventory**
| Column | Type | Notes |
|---|---|---|
| id | BIGINT PK auto | |
| room_type_id | VARCHAR UNIQUE FK → room_types.id | One row per room type |
| total_rooms | INT NOT NULL | Physical room count |

**guests**
| Column | Type |
|---|---|
| id | BIGINT PK auto |
| name | VARCHAR NOT NULL |
| email | VARCHAR NOT NULL |
| phone | VARCHAR NOT NULL |

**bookings**
| Column | Type | Notes |
|---|---|---|
| id | BIGINT PK auto | |
| reference | VARCHAR(24) UNIQUE NOT NULL | `TC` + 12 chars |
| guest_id | BIGINT FK → guests.id | |
| hotel_id | VARCHAR FK → hotels.id | |
| room_type_id | VARCHAR FK → room_types.id | |
| check_in | DATE NOT NULL | |
| check_out | DATE NOT NULL | |
| guests | INT NOT NULL | Guest count |
| rooms | INT NOT NULL DEFAULT 1 | Room count booked |
| subtotal | DECIMAL(12,2) NOT NULL | Before tax |
| taxes | DECIMAL(12,2) NOT NULL | 12% of subtotal |
| total | DECIMAL(12,2) NOT NULL | subtotal + taxes |
| status | ENUM(CONFIRMED, CANCELLED) NOT NULL | |
| created_at | TIMESTAMP NOT NULL | Immutable |
| updated_at | TIMESTAMP NOT NULL | Updated on cancel |

**booking_rooms** (join table, supports future multi-room bookings)
| Column | Type |
|---|---|
| id | BIGINT PK auto |
| booking_id | BIGINT FK → bookings.id |
| room_type_id | VARCHAR FK → room_types.id |
| quantity | INT NOT NULL |

### Relationships
- Hotel → RoomType: one-to-many
- RoomType → RoomInventory: one-to-one
- Booking → Hotel, RoomType, Guest: many-to-one
- Booking → BookingRoom: one-to-many

### Key constraints
- `bookings.reference` is UNIQUE — prevents duplicate references.
- `room_inventory.room_type_id` is UNIQUE — exactly one inventory row per room type.
- `booking_rooms(booking_id, room_type_id)` has a unique constraint.
- `check_in` and `check_out` are indexed together for fast overlap queries.

### Availability calculation

Available rooms for a date range = `total_rooms − occupied_rooms`

```sql
SELECT COALESCE(SUM(b.rooms), 0)
FROM bookings b
WHERE b.room_type_id = :roomId
  AND b.status = 'CONFIRMED'
  AND b.check_in  < :checkOut
  AND b.check_out > :checkIn
```

This is the standard half-open interval overlap condition. A booking that checks out on the same day another checks in is not counted as overlapping (the `<` and `>` are strict).

### Cancellation handling

`Booking.cancel()` sets `status = CANCELLED` and updates `updated_at`. Because the occupied query filters `status = 'CONFIRMED'`, cancelled bookings are automatically excluded from future availability calculations. No separate inventory adjustment is needed — the status change is the release.

---

## 3. API design

All endpoints are under `/api`. Errors return a consistent JSON body:

```json
{
  "timestamp": "2025-01-10T10:30:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Check-out must be after check-in"
}
```

### Hotel endpoints

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | `/api/hotels` | List all hotels with room types | 200 |
| GET | `/api/hotels/search?destination=Goa` | Search by name or location (also accepts `location` param) | 200 |
| GET | `/api/hotels/{id}` | Single hotel with room types | 200 / 404 |

### Availability endpoint

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | `/api/availability/{hotelId}?checkIn=&checkOut=&guests=` | Returns all room types for the hotel with `availableRooms` count. Rooms with `availableRooms: 0` are included so the frontend can show a sold-out state. Rooms whose capacity is less than the requested guest count are excluded. | 200 / 400 |

### Booking endpoints

| Method | Path | Purpose | Success |
|---|---|---|---|
| POST | `/api/bookings/price-estimate?roomId=&checkIn=&checkOut=&guests=&rooms=` | Returns `pricePerNight`, `nights`, `rooms`, `subtotal`, `taxes`, `total` without creating a booking | 200 / 400 |
| POST | `/api/bookings` | Create a booking. Backend validates dates, checks availability, calculates total, generates reference. | 200 / 400 / 409 |
| POST | `/api/bookings/lookup?reference=&email=` | Retrieve booking — requires both reference and email to match | 200 / 404 |
| GET | `/api/bookings/{reference}` | Retrieve booking by reference only (for Postman/Swagger use) | 200 / 404 |
| POST | `/api/bookings/{reference}/cancel` | Cancel a booking. Returns `{booking, status}`. | 200 / 404 / 409 |
| PATCH | `/api/bookings/{reference}/cancel` | Same cancellation, REST-idiomatic alternative | 200 / 404 / 409 |

### HTTP status codes used

| Code | Meaning |
|---|---|
| 200 | Success |
| 400 | Validation failure (bad dates, guest count, missing fields) |
| 404 | Resource not found (hotel, room type, booking) |
| 409 | Business rule conflict (no availability, already cancelled) |
| 500 | Unexpected server error |

---

## 4. Booking logic

### Price calculation

```
subtotal = pricePerNight × nights × roomCount
taxes    = subtotal × taxRate          (default 12%, configurable via TAX_RATE env var)
total    = subtotal + taxes
```

All monetary values use `BigDecimal` with `HALF_UP` rounding to 2 decimal places. The tax rate is read from the `TAX_RATE` environment variable so it can be changed without redeployment.

The frontend calls `POST /api/bookings/price-estimate` as the user fills in dates and displays the returned breakdown. When the booking is submitted, the backend recalculates the total independently — the frontend-submitted total is ignored.

### Date validation

Both `price()` and `create()` in `BookingService` call `validateDates()`:

1. Both dates must be non-null.
2. Check-out must be strictly after check-in (`checkOut.isAfter(checkIn)`).
3. Check-in must not be before today (`checkIn.isBefore(LocalDate.now())`).

Violations throw `IllegalArgumentException` which the exception handler maps to HTTP 400.

### Availability check

```
available = totalRooms − occupied(roomId, checkIn, checkOut)
```

`occupied()` counts the sum of `rooms` across all CONFIRMED bookings whose date range overlaps the requested range using the half-open interval condition described in section 2.

If `available < requestedRooms`, an `IllegalStateException` is thrown, mapped to HTTP 409.

### Cancellation

1. Load the booking by reference.
2. If status is already `CANCELLED`, throw `IllegalStateException` (HTTP 409) — prevents double-cancellation from releasing inventory twice.
3. Call `booking.cancel()` — sets status to `CANCELLED`, updates `updatedAt`.
4. Because the overlap query filters `status = CONFIRMED`, the cancelled booking is immediately excluded from future availability counts. No separate counter needs to be decremented.

---

## 5. Design decisions

### Why pessimistic locking for simultaneous bookings

The availability check and the booking creation must be atomic. Without a lock, two concurrent requests could both read `available = 1`, both pass the check, and both create a booking — resulting in overbooking.

The chosen approach: `InventoryRepository.lockByRoomId()` issues `SELECT ... FOR UPDATE` on the `room_inventory` row for the requested room type. The second concurrent transaction blocks at this point until the first commits. After the first transaction commits (booking created, occupied count increased), the second transaction re-reads the occupied count and correctly finds `available = 0`, then rejects with HTTP 409.

This is correct and sufficient for a single MySQL instance.

### Why a separate `room_inventory` table instead of a counter on `room_types`

Locking a dedicated inventory row is cleaner than locking the room type row, which would also block reads of room metadata (name, price, description) during a booking transaction. The inventory row is only touched during booking creation and availability checks.

### Why `BigDecimal` instead of `double` for money

Floating-point arithmetic (`double`) cannot represent many decimal fractions exactly. For example, `0.1 + 0.2 ≠ 0.3` in IEEE 754. `BigDecimal` with explicit scale and `HALF_UP` rounding gives exact, predictable results for monetary calculations.

### Why the lookup endpoint requires email

Booking references are short alphanumeric strings. Requiring the email address used at booking time means a user who guesses or finds a reference cannot view someone else's booking details. Both values must match — the error message is intentionally identical for "not found" and "wrong email" to avoid leaking whether a reference exists.

### Schema management

Flyway applies versioned schema migrations from `backend/src/main/resources/db/migration`. Hibernate runs in validation mode (`DDL_AUTO=validate`) so schema changes are explicit and auditable. Existing non-empty databases are baselined at version 1 by default; review the migration and back up the database before deployment.

### Why static image URLs in the frontend

The backend `imageUrl` column is empty in the seeded data. Rather than storing Unsplash URLs in the database (which would couple the database to external URLs), the frontend merges the API response with a local `data.js` file that holds the image URLs. This keeps the database clean and makes it easy to replace images later.

---

## 6. Simultaneous bookings

### The problem

Two users attempt to book the last available room for the same dates at the same time. Both requests arrive at the server within milliseconds of each other.

### What happens without protection

1. Request A reads: `totalRooms=1, occupied=0, available=1` — passes the check.
2. Request B reads: `totalRooms=1, occupied=0, available=1` — passes the check.
3. Both create a booking. The room is now double-booked.

### How this application prevents it

`InventoryRepository.lockByRoomId()` is annotated with `@Lock(LockModeType.PESSIMISTIC_WRITE)`. When executed inside a `@Transactional` method, Hibernate translates this to:

```sql
SELECT * FROM room_inventory WHERE room_type_id = ? FOR UPDATE
```

MySQL places an exclusive row-level lock on that inventory row.

**Sequence with two concurrent requests:**

1. Request A acquires the lock on the inventory row.
2. Request B attempts to acquire the same lock — MySQL blocks it.
3. Request A reads `occupied=0`, finds `available=1 ≥ 1`, creates the booking, commits. Lock released.
4. Request B acquires the lock. Reads `occupied=1` (the booking A just created is now committed). Finds `available=0 < 1`. Throws `IllegalStateException`. Returns HTTP 409 to the second user.

### Limitations

This works correctly for a single MySQL instance. If the application were deployed across multiple application server instances all connected to the same MySQL database, the database-level lock still works correctly because MySQL enforces it at the storage engine level regardless of which application server holds the connection.

A distributed deployment with multiple database replicas would require a different strategy such as optimistic locking with a version column and retry, or a distributed lock via Redis.

---

## 7. Surprise feature — Printable booking confirmation

### What it does

After a successful booking, the confirmation page shows a **Print / Save as PDF** button. Clicking it opens the browser's native print dialog. The printed output is a clean, structured A4 receipt containing:

- Thomas Cook branding header
- Booking reference (highlighted with a gold accent bar)
- Guest name, email, phone
- Hotel name and location
- Room type
- Check-in and check-out dates (DD-MM-YYYY)
- Number of nights
- Room rate per night
- Subtotal, taxes, and total amount

The rest of the page (navigation, hero image, action buttons) is completely hidden when printing.

### Why this feature was chosen

A printable confirmation is a practical, real-world feature that travellers genuinely use — to show at hotel check-in, to keep as a paper record, or to save as a PDF for offline access. It requires no extra dependencies, no server round-trip, and no third-party service. It demonstrates understanding of the `@media print` CSS feature and thoughtful UX design.

### How it was implemented

**`PrintConfirmation.jsx`** — a React component that renders a structured receipt layout. It is always present in the DOM but hidden on screen with `display: none`.

**`@media print` CSS block in `index.css`:**
- `.no-print` (the screen view, navbar, footer) gets `display: none !important`
- `.print-slip` gets `display: block` and is styled as a clean receipt: monospaced reference block, labelled rows, bold total line, footer note
- `print-color-adjust: exact` ensures background colours (the gold reference bar) print correctly

**`Confirmation.jsx`** — imports `PrintConfirmation`, passes all booking data as props, and adds a `<button onClick={() => window.print()}>` with a `Printer` icon.

No PDF library is needed. The browser's "Save as PDF" option in the print dialog handles PDF export on all platforms.

---

## 8. Limitations and improvements

### Current limitations

| Area | Limitation |
|---|---|
| Images | Hotel images are Unsplash URLs stored in the frontend `data.js`, not in the database. The backend `imageUrl` column is empty. |
| Authentication | None. The application is a public guest flow as required by the assignment. |
| Email delivery | No confirmation email is sent. The reference is only shown on screen and in the print slip. |
| Date format | Dates are stored and transmitted as ISO 8601 (`YYYY-MM-DD`) and displayed as `DD-MM-YYYY`. There is no timezone handling beyond UTC. |
| Multi-room bookings | The schema supports booking multiple rooms (`rooms` column, `booking_rooms` table) but the frontend always sends `rooms: 1`. |
| Distributed locking | Pessimistic locking works for a single database instance. A multi-replica deployment would need a different strategy. |
| Test coverage | 14 tests cover the core business logic. Controller-layer integration tests and frontend tests are not included. |

### Improvements with more time

1. **Store image URLs in the database** — add image URLs to the `SampleData` seeder and remove the frontend `data.js` dependency for images.
2. **Confirmation email** — send a booking confirmation email using Spring Mail and a simple HTML template.
3. **Controller integration tests** — add `@SpringBootTest` + `MockMvc` tests for the full HTTP request/response cycle including validation error shapes.
4. **Optimistic locking fallback** — add a `@Version` column to `RoomInventory` as a fallback for distributed deployments.
5. **Date picker UX** — replace the native HTML date inputs with a proper date range picker component that enforces check-out > check-in visually.
7. **Multiple room types per booking** — extend the booking form to allow selecting and pricing multiple room types in a single booking.
8. **Admin panel** — a simple view to list all bookings and manage hotel data (explicitly out of scope for this assessment).
