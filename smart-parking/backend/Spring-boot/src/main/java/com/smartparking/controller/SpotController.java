package com.smartparking.controller;

import com.smartparking.model.ParkingSpace;
import com.smartparking.service.ParkingService;
import com.smartparking.repository.ParkingSpaceRepository;
import com.smartparking.dto.ParkingDTOs.OccupancyResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/spots")
@CrossOrigin
public class SpotController {

    record SpotResponse(Long id, boolean occupied, Long sensorId, Long parkId) {}

    private final ParkingService parkingService;
    private final ParkingSpaceRepository spaceRepository;

    public SpotController(ParkingService parkingService, ParkingSpaceRepository spaceRepository) {
        this.parkingService = parkingService;
        this.spaceRepository = spaceRepository;
    }

    @GetMapping
    public List<SpotResponse> getAll() {
        return spaceRepository.findAll().stream()
                .filter(s -> s.getSpotNumber() != null)
                .map(s -> new SpotResponse(
                        s.getSpotNumber(),
                        s.getStatus() == ParkingSpace.Status.OCCUPIED,
                        null,
                        s.getPark() != null ? s.getPark().getId() : null))
                .toList();
    }

    @GetMapping("/{spotId}/occupancy-history")
    public ResponseEntity<Page<OccupancyResponse>> getSpotOccupancyHistory(@PathVariable Long spotId, Pageable pageable) {
        var spaceOpt = spaceRepository.findBySpotNumber(spotId);
        if (spaceOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(parkingService.getOccupancyHistory(spaceOpt.get().getId(), pageable));
    }
}
