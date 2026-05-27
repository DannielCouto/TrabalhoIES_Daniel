package com.smartparking.controller;

import com.smartparking.dto.ParkingDTOs.SensorRequest;
import com.smartparking.dto.ParkingDTOs.SensorResponse;
import com.smartparking.model.Sensor;
import com.smartparking.service.ParkingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sensors")
@CrossOrigin(origins = "http://localhost:3000")
public class SensorController {

    private final ParkingService parkingService;

    public SensorController(ParkingService parkingService) {
        this.parkingService = parkingService;
    }

    @GetMapping
    public ResponseEntity<List<SensorResponse>> getAllSensors() {
        return ResponseEntity.ok(parkingService.listSensors());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SensorResponse> getSensorById(@PathVariable Long id) {
        return ResponseEntity.ok(parkingService.getSensor(id));
    }

    @GetMapping("/space/{spaceId}")
    public ResponseEntity<List<SensorResponse>> getSensorsBySpace(@PathVariable Long spaceId) {
        return ResponseEntity.ok(parkingService.listSensorsBySpace(spaceId));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<SensorResponse>> getSensorsByStatus(@PathVariable Sensor.Status status) {
        return ResponseEntity.ok(parkingService.listSensorsByStatus(status));
    }

    @PostMapping
    public ResponseEntity<SensorResponse> createSensor(@Valid @RequestBody SensorRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(parkingService.createSensor(request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<SensorResponse> updateStatus(@PathVariable Long id, @RequestParam Sensor.Status status) {
        return ResponseEntity.ok(parkingService.updateSensorStatus(id, status));
    }

    @PatchMapping("/{id}/heartbeat")
    public ResponseEntity<SensorResponse> updateHeartbeat(@PathVariable Long id) {
        return ResponseEntity.ok(parkingService.heartbeat(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSensor(@PathVariable Long id) {
        parkingService.deleteSensor(id);
        return ResponseEntity.noContent().build();
    }
}
