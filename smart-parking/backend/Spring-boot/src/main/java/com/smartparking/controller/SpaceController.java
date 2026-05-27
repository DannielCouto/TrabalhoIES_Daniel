package com.smartparking.controller;

import com.smartparking.dto.ParkingDTOs.OccupancyResponse;
import com.smartparking.service.ParkingService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/spaces")
@CrossOrigin(origins = "http://localhost:3000")
public class SpaceController {

    private final ParkingService parkingService;

    public SpaceController(ParkingService parkingService) {
        this.parkingService = parkingService;
    }

    @GetMapping("/{spaceId}/occupancy-history")
    public ResponseEntity<Page<OccupancyResponse>> getOccupancyHistory(@PathVariable Long spaceId, Pageable pageable) {
        return ResponseEntity.ok(parkingService.getOccupancyHistory(spaceId, pageable));
    }

    @PatchMapping("/{spaceId}/status")
    public ResponseEntity<com.smartparking.dto.ParkingDTOs.SpaceResponse> updateSpaceStatus(@PathVariable Long spaceId, @RequestBody com.smartparking.dto.ParkingDTOs.SpaceStatusUpdate req) {
        var updated = parkingService.updateSpaceStatus(spaceId, req);
        return ResponseEntity.ok(updated);
    }
}