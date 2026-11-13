CREATE TABLE hotels (
    id VARCHAR(20) NOT NULL,
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    description VARCHAR(2000),
    rating DOUBLE,
    reviews INT,
    image_url VARCHAR(255),
    category VARCHAR(255),
    PRIMARY KEY (id),
    INDEX idx_hotel_location (location)
) ENGINE=InnoDB;

CREATE TABLE guests (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(255) NOT NULL,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE room_types (
    id VARCHAR(20) NOT NULL,
    hotel_id VARCHAR(20) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description VARCHAR(255),
    capacity INT NOT NULL,
    price_per_night DECIMAL(12, 2) NOT NULL,
    image_url VARCHAR(255),
    PRIMARY KEY (id),
    CONSTRAINT fk_room_types_hotel
        FOREIGN KEY (hotel_id) REFERENCES hotels (id)
) ENGINE=InnoDB;

CREATE TABLE room_inventory (
    id BIGINT NOT NULL AUTO_INCREMENT,
    room_type_id VARCHAR(20) NOT NULL,
    total_rooms INT NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_room_inventory_room_type UNIQUE (room_type_id),
    CONSTRAINT fk_room_inventory_room_type
        FOREIGN KEY (room_type_id) REFERENCES room_types (id)
) ENGINE=InnoDB;

CREATE TABLE hotel_amenities (
    hotel_id VARCHAR(20) NOT NULL,
    amenity VARCHAR(255),
    CONSTRAINT fk_hotel_amenities_hotel
        FOREIGN KEY (hotel_id) REFERENCES hotels (id)
) ENGINE=InnoDB;

CREATE TABLE bookings (
    id BIGINT NOT NULL AUTO_INCREMENT,
    reference VARCHAR(24) NOT NULL,
    guest_id BIGINT NOT NULL,
    hotel_id VARCHAR(20) NOT NULL,
    room_type_id VARCHAR(20) NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    guests INT NOT NULL,
    rooms INT NOT NULL DEFAULT 1,
    subtotal DECIMAL(12, 2) NOT NULL,
    taxes DECIMAL(12, 2) NOT NULL,
    total DECIMAL(12, 2) NOT NULL,
    status VARCHAR(255) NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_bookings_reference UNIQUE (reference),
    INDEX idx_booking_dates (check_in, check_out),
    CONSTRAINT fk_bookings_guest
        FOREIGN KEY (guest_id) REFERENCES guests (id),
    CONSTRAINT fk_bookings_hotel
        FOREIGN KEY (hotel_id) REFERENCES hotels (id),
    CONSTRAINT fk_bookings_room_type
        FOREIGN KEY (room_type_id) REFERENCES room_types (id)
) ENGINE=InnoDB;

CREATE TABLE booking_rooms (
    id BIGINT NOT NULL AUTO_INCREMENT,
    booking_id BIGINT NOT NULL,
    room_type_id VARCHAR(20) NOT NULL,
    quantity INT NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_booking_room UNIQUE (booking_id, room_type_id),
    CONSTRAINT fk_booking_rooms_booking
        FOREIGN KEY (booking_id) REFERENCES bookings (id),
    CONSTRAINT fk_booking_rooms_room_type
        FOREIGN KEY (room_type_id) REFERENCES room_types (id)
) ENGINE=InnoDB;
