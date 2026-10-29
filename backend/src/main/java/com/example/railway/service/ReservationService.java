package com.example.railway.service;

import com.example.railway.model.Reservation;
import com.example.railway.model.Train;
import com.example.railway.repository.ReservationRepository;
import com.example.railway.repository.TrainRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;

@Service
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final TrainRepository trainRepository;

    public ReservationService(ReservationRepository reservationRepository, TrainRepository trainRepository) {
        this.reservationRepository = reservationRepository;
        this.trainRepository = trainRepository;
    }

    @Transactional
    public Reservation createReservation(Long trainId, String passengerName, String seatClass) {
        if (trainId == null) {
            throw new IllegalArgumentException("Train ID must not be null");
        }
        Train train = trainRepository.findById(Objects.requireNonNull(trainId))
                .orElseThrow(() -> new IllegalArgumentException("Train not found with ID: " + trainId));

        if (train.getTotalSeats() == null || train.getTotalSeats() <= 0) {
            throw new IllegalStateException("No seats available for train " + train.getTrainNumber());
        }

        // Decrement available seat count atomically within transaction
        train.setTotalSeats(train.getTotalSeats() - 1);
        trainRepository.save(train);

        Reservation reservation = new Reservation();
        String pnrCode = "PNR-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        reservation.setReservationCode(pnrCode);
        reservation.setTrain(train);
        reservation.setPassengerName(passengerName != null ? passengerName : "Anonymous Passenger");
        reservation.setSeatClass(seatClass != null ? seatClass : "ECONOMY");
        reservation.setStatus("CONFIRMED");
        reservation.setCreatedAt(LocalDateTime.now());

        return reservationRepository.save(reservation);
    }

    public Optional<Reservation> getReservationByCode(String code) {
        return reservationRepository.findByReservationCode(code);
    }

    public Optional<Reservation> getReservationById(Long id) {
        if (id == null) return Optional.empty();
        return reservationRepository.findById(Objects.requireNonNull(id));
    }

    public List<Reservation> getAllReservations() {
        return reservationRepository.findAll();
    }

    @Transactional
    public Reservation cancelReservation(String code) {
        Reservation reservation = reservationRepository.findByReservationCode(code)
                .orElseThrow(() -> new IllegalArgumentException("Reservation not found with code: " + code));

        if ("CANCELLED".equalsIgnoreCase(reservation.getStatus())) {
            throw new IllegalStateException(
                "Reservation '" + code + "' is already cancelled and cannot be cancelled again.");
        }

        reservation.setStatus("CANCELLED");
        reservation.setCancelledAt(LocalDateTime.now());

        // Increment back the seat count
        Train train = reservation.getTrain();
        if (train != null && train.getTotalSeats() != null) {
            train.setTotalSeats(train.getTotalSeats() + 1);
            trainRepository.save(train);
        }

        return reservationRepository.save(reservation);
    }
}
