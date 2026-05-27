-- Smart Parking Management System Schema

CREATE TYPE reservation_status AS ENUM ('ACTIVE', 'COMPLETED', 'CANCELLED', 'EXPIRED');

-- Users
CREATE TABLE IF NOT EXISTS users (
    id            BIGSERIAL    PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(32)  NOT NULL DEFAULT 'CUSTOMER',
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Parking Parks
CREATE TABLE IF NOT EXISTS parking_parks (
    id         BIGSERIAL      PRIMARY KEY,
    name       VARCHAR(255)   NOT NULL,
    address    VARCHAR(500)   NOT NULL,
    latitude   DECIMAL(10, 8) NOT NULL,
    longitude  DECIMAL(11, 8) NOT NULL,
    capacity   INTEGER        NOT NULL CHECK (capacity > 0),
    created_at TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- Parking Spaces (spot_number used by sensor auto-provisioning)
CREATE TABLE IF NOT EXISTS parking_spaces (
    id          BIGSERIAL    PRIMARY KEY,
    park_id     BIGINT       NOT NULL REFERENCES parking_parks(id) ON DELETE CASCADE,
    type        VARCHAR(32)  NOT NULL DEFAULT 'STANDARD',
    status      VARCHAR(32)  NOT NULL DEFAULT 'AVAILABLE',
    spot_number BIGINT       UNIQUE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Sensors
CREATE TABLE IF NOT EXISTS sensors (
    id             BIGSERIAL    PRIMARY KEY,
    space_id       BIGINT       NOT NULL REFERENCES parking_spaces(id) ON DELETE CASCADE,
    external_id    BIGINT       UNIQUE,
    status         VARCHAR(32)  NOT NULL DEFAULT 'ACTIVE',
    last_heartbeat TIMESTAMPTZ,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Occupancy Events
CREATE TABLE IF NOT EXISTS occupancy_events (
    id        BIGSERIAL    PRIMARY KEY,
    space_id  BIGINT       NOT NULL REFERENCES parking_spaces(id) ON DELETE CASCADE,
    sensor_id BIGINT       NOT NULL REFERENCES sensors(id) ON DELETE CASCADE,
    status    VARCHAR(32)  NOT NULL,
    timestamp TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Reservations
CREATE TABLE IF NOT EXISTS reservations (
    id          BIGSERIAL          PRIMARY KEY,
    user_id     BIGINT             NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    space_id    BIGINT             NOT NULL REFERENCES parking_spaces(id) ON DELETE RESTRICT,
    start_time  TIMESTAMPTZ        NOT NULL,
    expiry_time TIMESTAMPTZ        NOT NULL,
    status      reservation_status NOT NULL DEFAULT 'ACTIVE',
    access_code VARCHAR(10)        NOT NULL,
    created_at  TIMESTAMPTZ        NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_reservation_times CHECK (expiry_time > start_time)
);

-- Tickets
-- VARCHAR instead of PostgreSQL ENUM so Hibernate's @Enumerated(EnumType.STRING) works via JDBC
CREATE TABLE IF NOT EXISTS tickets (
    id          BIGSERIAL    PRIMARY KEY,
    user_id     BIGINT       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject     VARCHAR(255) NOT NULL,
    description TEXT         NOT NULL,
    status      VARCHAR(32)  NOT NULL DEFAULT 'OPEN',
    priority    VARCHAR(32)  NOT NULL DEFAULT 'MEDIUM',
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    closed_at   TIMESTAMPTZ
);

-- Ticket References
CREATE TABLE IF NOT EXISTS ticket_references (
    id             BIGSERIAL    PRIMARY KEY,
    ticket_id      BIGINT       NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    reference_type VARCHAR(32)  NOT NULL,
    reference_id   BIGINT       NOT NULL
);

-- Ticket Messages
CREATE TABLE IF NOT EXISTS ticket_messages (
    id         BIGSERIAL    PRIMARY KEY,
    ticket_id  BIGINT       NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    sender_id  BIGINT       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message    TEXT         NOT NULL,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Ticket Assignments
CREATE TABLE IF NOT EXISTS ticket_assignments (
    id              BIGSERIAL    PRIMARY KEY,
    ticket_id       BIGINT       NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    support_user_id BIGINT       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    UNIQUE (ticket_id, support_user_id)
);

-- Notifications
-- VARCHAR(64) instead of a PostgreSQL ENUM so new types never require ALTER TYPE
CREATE TABLE IF NOT EXISTS notifications (
    id         BIGSERIAL    PRIMARY KEY,
    user_id    BIGINT       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type       VARCHAR(64)  NOT NULL,
    message    TEXT         NOT NULL,
    is_read    BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_parking_spaces_park_id        ON parking_spaces(park_id);
CREATE INDEX IF NOT EXISTS idx_parking_spaces_status         ON parking_spaces(status);
CREATE INDEX IF NOT EXISTS idx_sensors_space_id              ON sensors(space_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_sensors_external_id    ON sensors(external_id);
CREATE INDEX IF NOT EXISTS idx_occupancy_events_space_id     ON occupancy_events(space_id);
CREATE INDEX IF NOT EXISTS idx_occupancy_events_sensor_id    ON occupancy_events(sensor_id);
CREATE INDEX IF NOT EXISTS idx_occupancy_events_timestamp    ON occupancy_events(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_reservations_user_id          ON reservations(user_id);
CREATE INDEX IF NOT EXISTS idx_reservations_space_id         ON reservations(space_id);
CREATE INDEX IF NOT EXISTS idx_reservations_status           ON reservations(status);
CREATE INDEX IF NOT EXISTS idx_tickets_user_id               ON tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_tickets_status                ON tickets(status);
CREATE INDEX IF NOT EXISTS idx_ticket_messages_ticket_id     ON ticket_messages(ticket_id);
CREATE INDEX IF NOT EXISTS idx_ticket_assignments_ticket_id  ON ticket_assignments(ticket_id);
CREATE INDEX IF NOT EXISTS idx_ticket_assignments_support    ON ticket_assignments(support_user_id);
CREATE INDEX IF NOT EXISTS idx_ticket_references_ticket_id   ON ticket_references(ticket_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id         ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read         ON notifications(user_id, is_read);
