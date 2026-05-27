package com.smartparking.controller;

import com.smartparking.dto.ParkingDTOs;
import com.smartparking.service.ParkingService;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/parks")
@CrossOrigin
public class ParkController {

    private final ParkingService parkingService;

    public ParkController(ParkingService parkingService) {
        this.parkingService = parkingService;
    }

    @GetMapping
    public List<ParkingDTOs.ParkResponse> getAll(Pageable pageable) {
        return parkingService.listParks(pageable == null ? Pageable.unpaged() : pageable).getContent();
    }

    @PostMapping
    public ParkingDTOs.ParkResponse create(@RequestBody ParkingDTOs.ParkRequest req) {
        return parkingService.createPark(req);
    }
}