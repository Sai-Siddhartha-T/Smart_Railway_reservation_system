package com.example.railway;

import com.example.railway.repository.ReservationRepository;
import com.example.railway.repository.TrainRepository;
import com.example.railway.service.ReservationService;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@SpringBootTest
public class ReservationServiceLoadTest {

    @MockitoBean
    private ReservationRepository reservationRepository;

    @MockitoBean
    private TrainRepository trainRepository;

    @Autowired
    private ReservationService reservationService;

    @Test
    public void contextLoads() {
        Assertions.assertNotNull(reservationService);
    }
}
