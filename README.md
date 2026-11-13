# Thomas Cook Hotel Booking Portal

A full-stack hotel booking application built as an internship assessment. Users can browse Indian hotels, check room availability for specific dates, make bookings, retrieve and cancel reservations, and print a booking confirmation slip.

---

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, JavaScript, HTML5, CSS3 |
| Backend | Java 25, Spring Boot 3.5, Spring Data JPA, Hibernate, Maven |
| Database | MySQL 8 |
| Testing | JUnit 5, Mockito, Spring Boot Test, H2 (test scope) |

---

## Prerequisites

| Software | Minimum version |
|---|---|
| Java JDK | 25 |
| Maven | 3.9 |
| Node.js | 20.19 (or 22.12+) |
| npm | 9 |
| MySQL | 8.0 |

---

## MySQL setup

```sql
CREATE DATABASE thomas_cook_hotels CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

No manual table creation is needed. Flyway creates and versions the schema from `backend/src/main/resources/db/migration`; Hibernate validates it on startup (`DDL_AUTO=validate`). Sample data for six Indian hotels is seeded automatically when the hotel table is empty. Existing non-empty databases are baselined at migration version 1 by default; review the migration and back up the database before deployment.

---

## Environment variable configuration

### Backend

Copy `backend/.env.example` and set the values in your shell or IDE run configuration. Spring Boot reads environment variables directly â€” it does not load `.env` files automatically.

```
SERVER_PORT=8080
DB_URL=jdbc:mysql://localhost:3306/thomas_cook_hotels?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password
SESSION_COOKIE_SECURE=false
DDL_AUTO=validate
TAX_RATE=0.12
FRONTEND_ORIGIN=http://localhost:5173
```

**Never commit real credentials.** The `.gitignore` excludes `.env` and `application-local.properties`.
Set `SESSION_COOKIE_SECURE=true` when serving the application over HTTPS.

### Frontend

Copy `frontend/.env.example` to `frontend/.env.local`. The default values in `.env.development` already point to `http://localhost:8080/api` and are correct for local development â€” no changes needed unless you run the backend on a different port.

---

## Running the application locally

### 1 â€” Start the backend

```bash
# Set environment variables in your shell first, then:
cd backend
mvn spring-boot:run
```

The API starts on `http://localhost:8080`. Swagger UI is available at `http://localhost:8080/swagger-ui.html`.

On first start, Flyway creates all tables and the sample data runner seeds six hotels with two room types each.

### 2 â€” Start the frontend

```bash
cd frontend
npm install
npm run dev
```

The React app starts on `http://localhost:5173`.

### 3 â€” Run backend tests

```bash
cd backend
mvn test
```

11 tests run across three test classes. H2 in-memory database is used automatically for tests â€” no MySQL connection required.

---

## Main features

### Hotel listing and search
- Browse all six Indian hotels on the Hotels page.
- Search by city, landmark, or hotel name.
- Filter by price range and guest rating.
- Sort by recommended, price, or rating.

### Hotel details and availability
- View full hotel description, amenities, and room types.
- When check-in and check-out dates are provided, each room card shows live available room count or a "Sold out" badge.

### Booking
- Create an account or sign in before booking. Passwords are stored as BCrypt hashes; booking requests use an HTTP session and CSRF protection.
- A booking's guest email must match the signed-in account. New reservations are linked to that account; older guest bookings are not automatically claimed by matching an unverified email.
- Select a room and fill in guest name, email, and phone.
- The booking summary panel fetches a live price estimate from the backend as dates are entered â€” the total shown is always server-calculated.
- On submission the backend independently recalculates the total. The frontend-displayed amount is never trusted.
- A unique booking reference (format `TC` + 12 uppercase alphanumeric characters) is generated on the backend.

### Booking confirmation
- Displays hotel, guest, dates, nights, room rate, subtotal, taxes, and total.
- Dates are shown in DD-MM-YYYY format.
- A **Print / Save as PDF** button triggers the browser print dialog. The printed output is a clean A4 receipt showing only the booking data â€” no navigation, no images.

### Retrieve and cancel booking
- Enter booking reference and the email address used when booking.
- The backend verifies both before returning booking details.
- A confirmation modal prevents accidental cancellation.
- Cancellation updates the booking status to `CANCELLED` and immediately releases the reserved room inventory so other users can book those dates.

---

## Project structure

```
HM/
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ src/main/java/com/thomascook/hotel/
â”‚   â”‚   â”œâ”€â”€ config/          # SecurityConfig, SampleData seeder
â”‚   â”‚   â”œâ”€â”€ controller/      # HotelController, AvailabilityController, BookingController, ApiExceptionHandler
â”‚   â”‚   â”œâ”€â”€ dto/             # BookingRequest, BookingResponse, PriceBreakdown
â”‚   â”‚   â”œâ”€â”€ entity/          # Hotel, RoomType, RoomInventory, Booking, BookingRoom, Guest
â”‚   â”‚   â”œâ”€â”€ repository/      # Spring Data JPA repositories
â”‚   â”‚   â””â”€â”€ service/         # BookingService
â”‚   â”œâ”€â”€ src/test/            # BookingServiceTest, BookingRepositoryTest
â”‚   â”œâ”€â”€ postman/             # Postman collection
â”‚   â””â”€â”€ pom.xml
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ components/      # Navbar, Footer, HotelCard, RoomCard, BookingSummary, HotelSearchForm, PrintConfirmation, Common
â”‚   â”‚   â”œâ”€â”€ pages/           # Home, Hotels, Details, Booking, Confirmation, Bookings
â”‚   â”‚   â”œâ”€â”€ services/        # api.js (Axios)
â”‚   â”‚   â””â”€â”€ utils/           # format.js (currency, formatDate, nightsBetween)
â”‚   â””â”€â”€ package.json
â”œâ”€â”€ README.md
â””â”€â”€ DESIGN.md
```

---

## Sample hotels

| ID | Hotel | Location | Room types |
|---|---|---|---|
| h1 | The Leela Palace Udaipur | Udaipur, Rajasthan | Deluxe Room â‚¹18,500 Â· Premium Suite â‚¹26,400 |
| h2 | Taj Exotica Resort & Spa | Goa, India | Deluxe Room â‚¹12,900 Â· Premium Suite â‚¹21,500 |
| h3 | The Oberoi Rajvilas | Jaipur, Rajasthan | Deluxe Room â‚¹22,400 Â· Premium Suite â‚¹32,000 |
| h4 | The Kumaon | Almora, Uttarakhand | Deluxe Room â‚¹9,800 Â· Premium Suite â‚¹14,500 |
| h5 | ITC Grand Chola | Chennai, Tamil Nadu | Deluxe Room â‚¹11,200 Â· Premium Suite â‚¹18,900 |
| h6 | Wildflower Hall | Shimla, Himachal Pradesh | Deluxe Room â‚¹15,600 Â· Premium Suite â‚¹24,800 |

Each hotel has 12 Deluxe Rooms and 5 Premium Suites in inventory.

---

## API reference (quick)

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/logout` | Sign out and clear the session |
| GET | `/api/hotels` | List all hotels |
| GET | `/api/hotels/search?destination=Goa` | Search by name or location |
| GET | `/api/hotels/{id}` | Hotel details with room types |
| GET | `/api/availability/{hotelId}?checkIn=&checkOut=&guests=` | Available rooms for dates |
| POST | `/api/bookings/price-estimate?roomId=&checkIn=&checkOut=&guests=&rooms=` | Calculate price breakdown |
| POST | `/api/bookings` | Create booking |
| POST | `/api/bookings/lookup?reference=&email=` | Retrieve booking (email verified) |
| GET | `/api/bookings/{reference}` | Retrieve booking by reference |
| POST | `/api/bookings/{reference}/cancel` | Cancel booking |

Import `backend/postman/Thomas-Cook-Hotels.postman_collection.json` into Postman for ready-made requests. Interactive docs at `http://localhost:8080/swagger-ui.html`.

---

## Screenshots

Screenshots captured from the running application:

| Application view | Screenshot |
|---|---|
| Home page | ![Home page](Output/Home_page.png) |
| Home page variation 2 | ![Home page variation 2](Output/Home_page2.png) |
| Home page variation 3 | ![Home page variation 3](Output/Home_page3.png) |
| Explore hotels | ![Explore hotels](Output/Explore_page.png) |
| Sign in | ![Sign in](Output/Login_Page.png) |
| Sign up | ![Sign up](Output/Signup_Page.png) |
| Booking form | ![Booking form](Output/Booking_Page.png) |
| Booking confirmation | ![Booking confirmation](Output/Booking_Confirmation.png) |
| Printable booking bill | ![Printable booking bill](Output/Bill_Print.png) |
| Cancel booking | ![Cancel booking](Output/Cancel_Booking.png) |


---

## Approximate time spent

| Phase | Time |
|---|---|
| Database and API design | ~2 hours |
| Spring Boot backend | ~5 hours |
| React frontend | ~5 hours |
| Testing | ~2 hours |
| Print feature | ~1 hour |
| Documentation | ~2 hours |
| **Total** | **~17 hours** |

---

## Known limitations and unfinished items

- Hotel images are sourced from Unsplash URLs. The backend `imageUrl` column is empty in the seeded data; the frontend falls back to static `data.js` image URLs. A future improvement would store image URLs in the database.
- No authentication. The application is a public guest flow as required by the assignment.
- No payment integration, as explicitly excluded by the assignment.
- The `GET /api/bookings/{reference}` endpoint does not require email verification (it is kept for Postman/Swagger testing convenience). The frontend always uses the email-verified `POST /api/bookings/lookup` endpoint.
- Simultaneous booking protection uses pessimistic locking at the database row level. This works correctly for a single database instance. A distributed deployment would require a distributed lock or optimistic locking with retry.
