CREATE TABLE trains (
    id BIGSERIAL PRIMARY KEY,
    train_number VARCHAR(20) NOT NULL,
    name VARCHAR(100) NOT NULL,
    source_station VARCHAR(100) NOT NULL,
    destination_station VARCHAR(100) NOT NULL,
    departure_time VARCHAR(20) NOT NULL,
    arrival_time VARCHAR(20) NOT NULL,
    duration VARCHAR(20),
    classes VARCHAR(200),
    total_seats INTEGER NOT NULL,
    fare NUMERIC(10,2)
);

CREATE TABLE reservations (
    id BIGSERIAL PRIMARY KEY,
    reservation_code VARCHAR(50) UNIQUE NOT NULL,
    train_id BIGINT NOT NULL REFERENCES trains(id) ON DELETE CASCADE,
    passenger_name VARCHAR(100) NOT NULL,
    seat_class VARCHAR(20),
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP,
    cancelled_at TIMESTAMP
);

-- Seed data for demo
INSERT INTO trains (train_number, name, source_station, destination_station, departure_time, arrival_time, duration, classes, total_seats, fare)
VALUES
('12345', 'Express Line', 'Pune', 'Mumbai', '08:00', '12:00', '4h', 'ECONOMY,AC', 100, 1500.00),
('54321', 'Coastal Rider', 'Mumbai', 'Goa', '09:30', '15:30', '6h', 'ECONOMY,AC,SL', 80, 2000.00);

