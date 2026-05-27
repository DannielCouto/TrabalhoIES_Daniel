package com.smartparking.dto;

import com.smartparking.model.*;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public class ParkingDTOs {

    // ---- Parks ----
    public record ParkRequest(
            @NotBlank String name,
            @NotBlank String address,
            @NotNull @DecimalMin("-90") @DecimalMax("90") BigDecimal latitude,
            @NotNull @DecimalMin("-180") @DecimalMax("180") BigDecimal longitude,
            @NotNull @Min(1) Integer capacity
    ) {}

    public record ParkResponse(
            Long id, String name, String address,
            BigDecimal latitude, BigDecimal longitude,
            Integer capacity, String createdAt, long availableSpaces
    ) {
        public static ParkResponse from(ParkingPark p, long available) {
            return new ParkResponse(p.getId(), p.getName(), p.getAddress(),
                    p.getLatitude(), p.getLongitude(), p.getCapacity(),
                    p.getCreatedAt().toString(), available);
        }
    }

    // ---- Spaces ----
    public record SpaceRequest(
            @NotNull Long parkId,
            @NotNull ParkingSpace.Type type
    ) {}

    public record SpaceResponse(
            Long id, Long parkId, ParkingSpace.Type type,
            ParkingSpace.Status status, String createdAt
    ) {
        public static SpaceResponse from(ParkingSpace s) {
            return new SpaceResponse(s.getId(), s.getPark().getId(),
                    s.getType(), s.getStatus(), s.getCreatedAt().toString());
        }
    }

    public record SpaceStatusUpdate(@NotNull ParkingSpace.Status status) {}

    // ---- Sensors ----
    public record SensorRequest(@NotNull Long spaceId) {}

    public record SensorResponse(
            Long id, Long spaceId, Sensor.Status status, Long externalId,
            String lastHeartbeat, String createdAt
    ) {
        public static SensorResponse from(Sensor s) {
            return new SensorResponse(s.getId(), s.getSpace().getId(), s.getStatus(), s.getExternalId(),
                    s.getLastHeartbeat() != null ? s.getLastHeartbeat().toString() : null,
                    s.getCreatedAt().toString());
        }
    }

    public record HeartbeatRequest(@NotNull Sensor.Status status) {}

    // ---- Occupancy ----
    public record OccupancyRequest(
            @NotNull Long spaceId,
            @NotNull Long sensorId,
            @NotNull OccupancyEvent.Status status
    ) {}

    public record OccupancyResponse(
            Long id, Long spaceId, Long sensorId,
            OccupancyEvent.Status status, String timestamp
    ) {
        public static OccupancyResponse from(OccupancyEvent e) {
            return new OccupancyResponse(e.getId(), e.getSpace().getId(),
                    e.getSensor().getId(), e.getStatus(), e.getTimestamp().toString());
        }
    }
}
