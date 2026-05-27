package com.smartparking.messaging;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartparking.service.ParkingStateService;
import com.smartparking.service.ParkingService;
import com.smartparking.repository.SensorRepository;
import com.smartparking.repository.ParkingSpaceRepository;
import com.smartparking.repository.ParkingParkRepository;
import com.smartparking.model.ParkingSpace;
import com.smartparking.model.ParkingPark;
import com.smartparking.model.Sensor;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import com.smartparking.dto.ParkingDTOs.OccupancyRequest;
import com.smartparking.model.OccupancyEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class OccupancyEventConsumer {

    private static final Logger LOGGER = LoggerFactory.getLogger(OccupancyEventConsumer.class);

    private final ObjectMapper objectMapper;
    private final ParkingStateService parkingStateService;
    private final ParkingService parkingService;
    private final SensorRepository sensorRepository;
    private final ParkingSpaceRepository spaceRepository;
    private final ParkingParkRepository parkRepository;

    public OccupancyEventConsumer(ObjectMapper objectMapper, ParkingStateService parkingStateService, ParkingService parkingService, SensorRepository sensorRepository, ParkingSpaceRepository spaceRepository, ParkingParkRepository parkRepository) {
        this.objectMapper = objectMapper;
        this.parkingStateService = parkingStateService;
        this.parkingService = parkingService;
        this.sensorRepository = sensorRepository;
        this.spaceRepository = spaceRepository;
        this.parkRepository = parkRepository;
    }

    @RabbitListener(queues = "${smartparking.rabbitmq.occupancy-queue:occupancy_events}")
    public void consume(String payload) {
        try {
            JsonNode root = objectMapper.readTree(payload);
            Integer spotId = readSpotId(root);
            Boolean occupied = readOccupied(root);
            Integer sensorIdInt = readSensorId(root);
            Integer parkIdInt = readParkId(root);

            if (spotId == null || occupied == null) {
                LOGGER.warn("Ignored occupancy message due to missing fields (spotId/occupied). Payload={}", payload);
                return;
            }

            Long sensorId = sensorIdInt == null ? null : sensorIdInt.longValue();
            Long parkId = parkIdInt == null ? null : parkIdInt.longValue();
            parkingStateService.applySensorUpdate(spotId, occupied, sensorId, parkId);
            LOGGER.debug("Processed occupancy update: spotId={}, occupied={}, sensorId={}, parkId={}", spotId, occupied, sensorId, parkId);

            // Persist occupancy event: resolve or create sensor & space by external sensor id / spot number
            if (sensorId != null) {
                try {
                    var sensorOpt = sensorRepository.findByExternalId(sensorId);
                    Long dbSensorId = null;
                    Long dbSpaceId = null;

                    if (sensorOpt.isPresent()) {
                        var sensor = sensorOpt.get();
                        dbSensorId = sensor.getId();
                        dbSpaceId = sensor.getSpace().getId();
                    } else {
                        // find or create space by spotNumber
                        var spaceOpt = spaceRepository.findBySpotNumber((long) spotId);
                        ParkingSpace space;
                        if (spaceOpt.isPresent()) {
                            space = spaceOpt.get();
                        } else {
                            // resolve park by provided parkId if available, otherwise fallback to first or auto-create
                            ParkingPark park = null;
                            if (parkIdInt != null) {
                                var parkOpt = parkRepository.findById(((long) parkIdInt));
                                if (parkOpt.isPresent()) {
                                    park = parkOpt.get();
                                }
                            }
                            if (park == null) {
                                park = parkRepository.findAll().stream().findFirst().orElseGet(() -> {
                                    ParkingPark p = ParkingPark.builder()
                                            .name("Auto Park")
                                            .address("Auto-created")
                                            .latitude(BigDecimal.ZERO)
                                            .longitude(BigDecimal.ZERO)
                                            .capacity(1)
                                            .build();
                                    return parkRepository.save(p);
                                });
                            }

                            space = ParkingSpace.builder()
                                    .park(park)
                                    .type(ParkingSpace.Type.STANDARD)
                                    .status(ParkingSpace.Status.AVAILABLE)
                                    .spotNumber((long) spotId)
                                    .build();
                            space = spaceRepository.save(space);
                        }

                        // create sensor mapped to the found/created space
                        Sensor sensor = Sensor.builder()
                                .space(space)
                                .status(Sensor.Status.ACTIVE)
                                .externalId(sensorId)
                                .lastHeartbeat(OffsetDateTime.now())
                                .build();
                        sensor = sensorRepository.save(sensor);
                        dbSensorId = sensor.getId();
                        dbSpaceId = space.getId();
                    }

                    if (dbSensorId != null && dbSpaceId != null) {
                        OccupancyRequest req = new OccupancyRequest(dbSpaceId, dbSensorId,
                                occupied ? OccupancyEvent.Status.OCCUPIED : OccupancyEvent.Status.VACANT);
                        parkingService.recordOccupancy(req);
                    }
                } catch (Exception ex) {
                    LOGGER.warn("Failed to persist occupancy event (spotId={}, sensorId={}). Reason={}", spotId, sensorId, ex.getMessage());
                }
            }
        } catch (Exception ex) {
            LOGGER.warn("Failed to process occupancy message. Payload={}", payload, ex);
        }
    }

    private Integer readSensorId(JsonNode root) {
        JsonNode node = firstPresent(root, "sensorId", "sensor_id", "sensor");
        if (node == null || node.isNull()) {
            return null;
        }

        if (node.isInt() || node.isLong()) {
            return node.asInt();
        }

        if (node.isTextual()) {
            try {
                return Integer.parseInt(node.asText().trim());
            } catch (NumberFormatException ignored) {
                return null;
            }
        }

        return null;
    }

    private Integer readSpotId(JsonNode root) {
        JsonNode node = firstPresent(root, "spotId", "spot_id", "id", "spot");
        if (node == null || node.isNull()) {
            return null;
        }

        if (node.isInt() || node.isLong()) {
            return node.asInt();
        }

        if (node.isTextual()) {
            try {
                return Integer.parseInt(node.asText().trim());
            } catch (NumberFormatException ignored) {
                return null;
            }
        }

        return null;
    }

    private Integer readParkId(JsonNode root) {
        JsonNode node = firstPresent(root, "parkId", "park_id", "park");
        if (node == null || node.isNull()) return null;
        if (node.isInt() || node.isLong()) return node.asInt();
        if (node.isTextual()) {
            try { return Integer.parseInt(node.asText().trim()); } catch (NumberFormatException ignored) { return null; }
        }
        return null;
    }

    private Boolean readOccupied(JsonNode root) {
        JsonNode node = firstPresent(root, "occupied", "isOccupied", "is_occupied", "status", "state");
        if (node == null || node.isNull()) {
            return null;
        }

        if (node.isBoolean()) {
            return node.asBoolean();
        }

        if (node.isInt() || node.isLong()) {
            return node.asInt() != 0;
        }

        if (node.isTextual()) {
            String value = node.asText().trim().toLowerCase();
            if ("true".equals(value) || "1".equals(value) || "occupied".equals(value) || "busy".equals(value)) {
                return true;
            }
            if ("false".equals(value) || "0".equals(value) || "free".equals(value) || "vacant".equals(value) || "empty".equals(value)) {
                return false;
            }
        }

        return null;
    }

    private JsonNode firstPresent(JsonNode root, String... fieldNames) {
        for (String fieldName : fieldNames) {
            if (root.has(fieldName)) {
                return root.get(fieldName);
            }
        }

        return null;
    }
}
