package com.smartparking.service;

import com.smartparking.model.Spot;
import com.smartparking.repository.SpotRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SpotService {

    private final SpotRepository repo;
    private final ParkingStateService parkingStateService;

    public SpotService(SpotRepository repo, ParkingStateService parkingStateService) {
        this.repo = repo;
        this.parkingStateService = parkingStateService;
    }

    public List<Spot> getAll() {
        List<Spot> persisted = repo.findAll();
        if (persisted == null || persisted.isEmpty()) {
            return parkingStateService.getSpotsSnapshot();
        }
        return persisted;
    }

    public Spot updateSpot(Long id, boolean occupied) {
        Spot spot = repo.findById(id).orElseThrow();
        spot.setOccupied(occupied);
        return repo.save(spot);
    }
}