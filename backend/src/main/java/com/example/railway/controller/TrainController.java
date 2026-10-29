package com.example.railway.controller;

import com.example.railway.model.Train;
import com.example.railway.repository.TrainRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

@RestController
@RequestMapping("/api/trains")
@CrossOrigin(origins = "*")
public class TrainController {

    private final TrainRepository trainRepository;

    public TrainController(TrainRepository trainRepository) {
        this.trainRepository = trainRepository;
    }

    @GetMapping
    public ResponseEntity<List<Train>> getAllTrains() {
        return ResponseEntity.ok(trainRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Train> getTrainById(@PathVariable("id") Long id) {
        if (id == null) {
            return ResponseEntity.badRequest().build();
        }
        Optional<Train> train = trainRepository.findById(Objects.requireNonNull(id));
        return train.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/search")
    public ResponseEntity<List<Train>> searchTrains(
            @RequestParam(name = "source", required = false, defaultValue = "") String source,
            @RequestParam(name = "destination", required = false, defaultValue = "") String destination) {
        if (source.trim().isEmpty() && destination.trim().isEmpty()) {
            return ResponseEntity.ok(trainRepository.findAll());
        }
        List<Train> results = trainRepository.findBySourceStationContainingIgnoreCaseAndDestinationStationContainingIgnoreCase(
                source.trim(), destination.trim()
        );
        return ResponseEntity.ok(results);
    }

    @GetMapping("/{id}/availability")
    public ResponseEntity<?> getAvailability(@PathVariable("id") Long id) {
        if (id == null) {
            return ResponseEntity.badRequest().build();
        }
        Optional<Train> trainOpt = trainRepository.findById(Objects.requireNonNull(id));
        if (trainOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Train train = trainOpt.get();
        return ResponseEntity.ok(Map.of(
                "trainId", train.getId(),
                "trainNumber", train.getTrainNumber(),
                "name", train.getName(),
                "availableSeats", train.getTotalSeats(),
                "classes", train.getClasses() != null ? train.getClasses() : "ECONOMY,AC",
                "fare", train.getFare() != null ? train.getFare() : 1000.00
        ));
    }
}
