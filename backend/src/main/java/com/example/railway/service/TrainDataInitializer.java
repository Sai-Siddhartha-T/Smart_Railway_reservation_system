package com.example.railway.service;

import com.example.railway.model.Train;
import com.example.railway.repository.TrainRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class TrainDataInitializer implements ApplicationRunner {

    private static final Logger logger = LoggerFactory.getLogger(TrainDataInitializer.class);

    private static final List<Train> DEMO_TRAINS = List.of(
            train("12101", "Deccan Morning Express", "Pune", "Mumbai", "06:15", "10:00", "3h 45m", "ECONOMY,AC", 120, 650),
            train("12102", "Deccan Day Express", "Mumbai", "Pune", "11:00", "14:45", "3h 45m", "ECONOMY,AC", 95, 650),
            train("12103", "Sahyadri Evening Express", "Pune", "Mumbai", "18:20", "22:10", "3h 50m", "ECONOMY,AC,SL", 0, 720),
            train("12104", "Sahyadri Night Express", "Mumbai", "Pune", "20:00", "23:50", "3h 50m", "ECONOMY,AC,SL", 44, 720),
            train("22901", "Western Sunrise Express", "Mumbai", "Ahmedabad", "06:40", "13:15", "6h 35m", "ECONOMY,AC", 86, 980),
            train("22902", "Western Return Express", "Ahmedabad", "Mumbai", "15:10", "21:45", "6h 35m", "ECONOMY,AC", 71, 980),
            train("10101", "Konkan Night Express", "Mumbai", "Goa", "22:00", "08:15", "10h 15m", "SLEEPER,AC", 63, 1250),
            train("10102", "Konkan Return Express", "Goa", "Mumbai", "19:00", "05:15", "10h 15m", "SLEEPER,AC", 38, 1250),
            train("12985", "Pink City Morning Express", "Delhi", "Jaipur", "06:00", "10:30", "4h 30m", "ECONOMY,AC", 112, 780),
            train("12986", "Pink City Evening Express", "Jaipur", "Delhi", "16:00", "20:30", "4h 30m", "ECONOMY,AC", 97, 780),
            train("12419", "Awadh Night Express", "Delhi", "Lucknow", "22:00", "06:30", "8h 30m", "SLEEPER,AC", 74, 1150),
            train("12420", "Awadh Return Express", "Lucknow", "Delhi", "22:30", "07:00", "8h 30m", "SLEEPER,AC", 52, 1150),
            train("12559", "Kashi Overnight Express", "Delhi", "Varanasi", "18:30", "08:00", "13h 30m", "SLEEPER,AC", 91, 1450),
            train("12560", "Kashi Return Express", "Varanasi", "Delhi", "19:00", "08:30", "13h 30m", "SLEEPER,AC", 67, 1450),
            train("12155", "Central India Night Express", "Delhi", "Bhopal", "20:15", "07:10", "10h 55m", "SLEEPER,AC", 48, 1320),
            train("12156", "Central India Return Express", "Bhopal", "Delhi", "19:00", "05:55", "10h 55m", "SLEEPER,AC", 58, 1320),
            train("22111", "Satpura Day Express", "Bhopal", "Nagpur", "07:30", "13:45", "6h 15m", "ECONOMY,AC", 103, 840),
            train("22112", "Satpura Return Express", "Nagpur", "Bhopal", "14:15", "20:30", "6h 15m", "ECONOMY,AC", 89, 840),
            train("16571", "Deccan Night Express", "Hyderabad", "Bengaluru", "21:00", "07:00", "10h", "SLEEPER,AC", 56, 1180),
            train("16572", "Deccan Return Express", "Bengaluru", "Hyderabad", "20:00", "06:15", "10h 15m", "SLEEPER,AC", 41, 1180),
            train("12607", "Chennai Morning Express", "Bengaluru", "Chennai", "06:00", "10:45", "4h 45m", "ECONOMY,AC", 134, 760),
            train("12608", "Chennai Return Express", "Chennai", "Bengaluru", "15:30", "20:15", "4h 45m", "ECONOMY,AC", 108, 760),
            train("12623", "Malabar Night Express", "Chennai", "Kochi", "17:00", "06:45", "13h 45m", "SLEEPER,AC", 82, 1420),
            train("12624", "Malabar Return Express", "Kochi", "Chennai", "19:30", "08:30", "13h", "SLEEPER,AC", 69, 1420),
            train("12333", "Ganga Day Express", "Kolkata", "Varanasi", "13:10", "08:00", "18h 50m", "SLEEPER,AC", 76, 1580),
            train("12334", "Ganga Return Express", "Varanasi", "Kolkata", "17:45", "12:15", "18h 30m", "SLEEPER,AC", 61, 1580),
            train("12301", "Eastern Night Express", "Kolkata", "Delhi", "17:00", "10:00", "17h", "SLEEPER,AC", 43, 1750),
            train("12302", "Eastern Return Express", "Delhi", "Kolkata", "16:55", "10:05", "17h 10m", "SLEEPER,AC", 35, 1750)
    );

    private final TrainRepository trainRepository;

    public TrainDataInitializer(TrainRepository trainRepository) {
        this.trainRepository = trainRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        Set<String> existingTrainNumbers = trainRepository.findAll().stream()
                .map(Train::getTrainNumber)
                .collect(Collectors.toSet());
        List<Train> missingTrains = DEMO_TRAINS.stream()
                .filter(train -> !existingTrainNumbers.contains(train.getTrainNumber()))
                .toList();

        if (!missingTrains.isEmpty()) {
            trainRepository.saveAll(missingTrains);
            logger.info("Added {} demo train schedules across 15 Indian cities", missingTrains.size());
        }
    }

    private static Train train(
            String number, String name, String source, String destination, String departure, String arrival,
            String duration, String classes, int seats, long fare) {
        Train train = new Train();
        train.setTrainNumber(number);
        train.setName(name);
        train.setSourceStation(source);
        train.setDestinationStation(destination);
        train.setDepartureTime(departure);
        train.setArrivalTime(arrival);
        train.setDuration(duration);
        train.setClasses(classes);
        train.setTotalSeats(seats);
        train.setFare(BigDecimal.valueOf(fare));
        return train;
    }
}
