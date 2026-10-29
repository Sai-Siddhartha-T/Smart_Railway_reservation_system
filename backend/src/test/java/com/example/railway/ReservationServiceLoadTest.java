package com.example.railway;

import com.example.railway.repository.ReservationRepository;
import com.example.railway.repository.TrainRepository;
import com.example.railway.service.ReservationService;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;

@SpringBootTest
public class ReservationServiceLoadTest {

    @MockBean
    private ReservationRepository reservationRepository;

    @MockBean
    private TrainRepository trainRepository;

    @Autowired
    private ReservationService reservationService;

    @Test
    public void contextLoads() {
        Assertions.assertNotNull(reservationService);
    }
}
