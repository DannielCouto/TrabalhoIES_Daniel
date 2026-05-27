package com.smartparking.controller;

import com.smartparking.model.Spot;
import com.smartparking.service.ParkingStateService;
import org.springframework.stereotype.Controller;

import jakarta.annotation.PostConstruct;
import java.util.*;
import java.util.concurrent.*;

@Controller
public class ParkingWebSocketController {

    private final ParkingStateService parkingStateService;
    private final Random random = new Random();

    public ParkingWebSocketController(ParkingStateService parkingStateService) {
        this.parkingStateService = parkingStateService;
    }

    @PostConstruct
    public void initializeParking() {
        // Initialize 20 parking spots with random occupancy
        parkingStateService.initializeIfEmpty(20);

        // Periodically randomize spots for simulation/testing
        Executors.newSingleThreadScheduledExecutor()
                .scheduleAtFixedRate(this::simulateRandomUpdates, 30, 30, TimeUnit.SECONDS);
    }

    private void simulateRandomUpdates() {
        // Randomly update some spots (only during development/testing)
        for (int i = 0; i < 20; i++) {
            if (random.nextDouble() > 0.8) {
                parkingStateService.applySensorUpdate(i, random.nextBoolean(), null, null);
            }
        }
    }
}