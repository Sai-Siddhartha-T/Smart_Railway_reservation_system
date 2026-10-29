package com.example.railway;

import com.example.railway.model.Reservation;
import com.example.railway.model.Train;
import com.example.railway.repository.ReservationRepository;
import com.example.railway.repository.TrainRepository;
import com.example.railway.service.ReservationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.Objects;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

public class ReservationServiceTest {

    private ReservationRepository reservationRepository;
    private TrainRepository trainRepository;
    private ReservationService reservationService;

    @BeforeEach
    public void setup() {
        reservationRepository = mock(ReservationRepository.class);
        trainRepository = mock(TrainRepository.class);
        reservationService = new ReservationService(reservationRepository, trainRepository);
    }

    @Test
    public void testCreateReservationSuccess() {
        Train train = new Train();
        train.setId(1L);
        train.setTrainNumber("12345");
        train.setName("Express");
        train.setTotalSeats(10);
        train.setFare(BigDecimal.valueOf(500.00));

        when(trainRepository.findById(1L)).thenReturn(Optional.of(train));
        when(reservationRepository.save(any(Reservation.class))).thenAnswer(invocation -> invocation.getArgument(0, Reservation.class));

        Reservation result = reservationService.createReservation(1L, "John Doe", "AC");

        assertNotNull(result);
        assertEquals("John Doe", result.getPassengerName());
        assertEquals("CONFIRMED", result.getStatus());
        assertEquals(9, train.getTotalSeats());
        assertNotNull(result.getReservationCode());
        assertTrue(Objects.requireNonNull(result.getReservationCode()).startsWith("PNR-"));
        verify(trainRepository).save(train);
        verify(reservationRepository).save(any(Reservation.class));
    }

    @Test
    public void testCreateReservationNoSeatsThrowsException() {
        Train train = new Train();
        train.setId(1L);
        train.setTotalSeats(0);

        when(trainRepository.findById(1L)).thenReturn(Optional.of(train));

        IllegalStateException ex = assertThrows(IllegalStateException.class, () -> {
            reservationService.createReservation(1L, "Jane Doe", "ECONOMY");
        });

        assertNotNull(ex.getMessage());
        assertTrue(Objects.requireNonNull(ex.getMessage()).contains("No seats available"));
    }

    @Test
    public void testCancelReservationSuccess() {
        Train train = new Train();
        train.setId(1L);
        train.setTotalSeats(5);

        Reservation res = new Reservation();
        res.setReservationCode("PNR-TEST");
        res.setTrain(train);
        res.setStatus("CONFIRMED");

        when(reservationRepository.findByReservationCode("PNR-TEST")).thenReturn(Optional.of(res));
        when(reservationRepository.save(any(Reservation.class))).thenAnswer(invocation -> invocation.getArgument(0, Reservation.class));

        Reservation cancelled = reservationService.cancelReservation("PNR-TEST");

        assertNotNull(cancelled);
        assertEquals("CANCELLED", cancelled.getStatus());
        assertEquals(6, train.getTotalSeats());
        assertNotNull(cancelled.getCancelledAt());
        verify(trainRepository).save(train);
    }

    @Test
    public void testDoubleCancellationThrowsException() {
        Reservation res = new Reservation();
        res.setReservationCode("PNR-CANCELLED");
        res.setStatus("CANCELLED");

        when(reservationRepository.findByReservationCode("PNR-CANCELLED")).thenReturn(Optional.of(res));

        IllegalStateException ex = assertThrows(IllegalStateException.class, () -> {
            reservationService.cancelReservation("PNR-CANCELLED");
        });

        assertNotNull(ex.getMessage());
        assertTrue(Objects.requireNonNull(ex.getMessage()).contains("already cancelled"));
    }

    @Test
    public void testCancelNonExistentCodeThrowsException() {
        when(reservationRepository.findByReservationCode("PNR-GHOST")).thenReturn(Optional.empty());

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () -> {
            reservationService.cancelReservation("PNR-GHOST");
        });

        assertNotNull(ex.getMessage());
        assertTrue(Objects.requireNonNull(ex.getMessage()).contains("Reservation not found"));
    }
}
