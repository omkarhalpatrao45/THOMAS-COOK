ALTER TABLE bookings
    ADD COLUMN account_id BIGINT NULL,
    ADD INDEX idx_bookings_account_created (account_id, created_at),
    ADD CONSTRAINT fk_bookings_account
        FOREIGN KEY (account_id) REFERENCES user_accounts (id);
