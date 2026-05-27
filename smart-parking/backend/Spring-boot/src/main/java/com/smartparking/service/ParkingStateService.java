package com.smartparking.service;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class ParkingStateService {

    public static class SpotState {
        private final Long id;
        private boolean occupied;
        private Long sensorId;
        private Long parkId;

        public SpotState(Long id, boolean occupied) {
            this.id = id;
            this.occupied = occupied;
        }

        public Long getId() { return id; }
        public boolean isOccupied() { return occupied; }
        public void setOccupied(boolean occupied) { this.occupied = occupied; }
        public Long getSensorId() { return sensorId; }
        public void setSensorId(Long sensorId) { this.sensorId = sensorId; }
        public Long getParkId() { return parkId; }
        public void setParkId(Long parkId) { this.parkId = parkId; }
    }

    private final SimpMessagingTemplate messagingTemplate;
    private final List<SpotState> spots = new ArrayList<>();

    public ParkingStateService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public synchronized void initializeIfEmpty(int numberOfSpots) {
        if (!spots.isEmpty()) {
            return;
        }

        for (int i = 0; i < numberOfSpots; i++) {
            spots.add(new SpotState((long) i, ThreadLocalRandom.current().nextBoolean()));
        }

        broadcast();
    }

    public synchronized void randomizeAndBroadcast(double toggleProbability) {
        for (SpotState spot : spots) {
            if (ThreadLocalRandom.current().nextDouble() < toggleProbability) {
                spot.setOccupied(!spot.isOccupied());
            }
        }

        broadcast();
    }

    public synchronized void applySensorUpdate(int spotId, boolean occupied, Long sensorId, Long parkId) {
        SpotState spot = findById((long) spotId);
        if (spot == null) {
            spot = new SpotState((long) spotId, occupied);
            spot.setSensorId(sensorId);
            spot.setParkId(parkId);
            spots.add(spot);
            spots.sort(Comparator.comparingLong(SpotState::getId));
        } else {
            spot.setOccupied(occupied);
            if (sensorId != null) spot.setSensorId(sensorId);
            if (parkId != null) spot.setParkId(parkId);
        }

        broadcast();
    }

    private SpotState findById(Long spotId) {
        for (SpotState spot : spots) {
            if (spot.getId().equals(spotId)) return spot;
        }
        return null;
    }

    private void broadcast() {
        messagingTemplate.convertAndSend("/topic/parking", new ArrayList<>(spots));
    }

    public synchronized List<SpotState> getSpotsSnapshot() {
        return new ArrayList<>(spots);
    }
}
