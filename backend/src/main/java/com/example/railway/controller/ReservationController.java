package com.example.railway.controller;

import com.example.railway.model.Reservation;
import com.example.railway.service.ReservationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/reservations")
@CrossOrigin(origins = "*")
public class ReservationController {

    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    @PostMapping
    public ResponseEntity<?> createReservation(@RequestBody Map<String, Object> payload) {
        try {
            if (payload == null || !payload.containsKey("trainId")) {
                return ResponseEntity.badRequest().body(Map.of("error", "trainId is required"));
            }
            Long trainId = ((Number) payload.get("trainId")).longValue();
            String passengerName = (String) payload.getOrDefault("passengerName", "Passenger");
            String seatClass = (String) payload.getOrDefault("seatClass", "ECONOMY");

            Reservation reservation = reservationService.createReservation(trainId, passengerName, seatClass);
            return ResponseEntity.status(HttpStatus.CREATED).body(reservation);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{code}")
    public ResponseEntity<Reservation> getReservation(@PathVariable("code") String code) {
        Optional<Reservation> reservation = reservationService.getReservationByCode(code);
        if (reservation.isEmpty()) {
            // Also attempt ID lookup if code is numeric
            try {
                Long id = Long.parseLong(code);
                reservation = reservationService.getReservationById(id);
            } catch (NumberFormatException ignored) {}
        }
        return reservation.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping
    public ResponseEntity<List<Reservation>> getAllReservations() {
        return ResponseEntity.ok(reservationService.getAllReservations());
    }

    @PostMapping("/{code}/cancel")
    public ResponseEntity<?> cancelReservation(@PathVariable("code") String code) {
        try {
            Reservation reservation = reservationService.cancelReservation(code);
            return ResponseEntity.ok(reservation);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", e.getMessage()));
        }
    }
}
