package com.example.railway.repository;

import com.example.railway.model.Train;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TrainRepository extends JpaRepository<Train, Long> {
    List<Train> findBySourceStationContainingIgnoreCaseAndDestinationStationContainingIgnoreCase(String source, String destination);
}

