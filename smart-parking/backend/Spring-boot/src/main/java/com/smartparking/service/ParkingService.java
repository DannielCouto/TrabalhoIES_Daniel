package com.smartparking.service;

import com.smartparking.dto.ParkingDTOs.*;
import com.smartparking.model.*;
import com.smartparking.exception.BadRequestException;
import com.smartparking.exception.ResourceNotFoundException;
import com.smartparking.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ParkingService {

    private final ParkingParkRepository parkRepo;
    private final ParkingSpaceRepository spaceRepo;
    private final SensorRepository sensorRepo;
    private final OccupancyEventRepository occupancyRepo;
    private final NotificationService notificationService;

    // ---- Parks ----
    @Transactional
    public ParkResponse createPark(ParkRequest req) {
        ParkingPark park = ParkingPark.builder()
                .name(req.name()).address(req.address())
                .latitude(req.latitude()).longitude(req.longitude())
                .capacity(req.capacity()).build();
        park = parkRepo.save(park);
        return ParkResponse.from(park, 0);
    }

    public Page<ParkResponse> listParks(Pageable pageable) {
        return parkRepo.findAll(pageable)
                .map(p -> ParkResponse.from(p, spaceRepo.countAvailableByPark(p.getId())));
    }

    public ParkResponse getPark(Long id) {
        ParkingPark park = parkRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ParkingPark", id));
        return ParkResponse.from(park, spaceRepo.countAvailableByPark(id));
    }

    @Transactional
    public ParkResponse updatePark(Long id, ParkRequest req) {
        ParkingPark park = parkRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ParkingPark", id));
        park.setName(req.name());
        park.setAddress(req.address());
        park.setLatitude(req.latitude());
        park.setLongitude(req.longitude());
        park.setCapacity(req.capacity());
        return ParkResponse.from(parkRepo.save(park), spaceRepo.countAvailableByPark(id));
    }

    @Transactional
    public void deletePark(Long id) {
        if (!parkRepo.existsById(id)) throw new ResourceNotFoundException("ParkingPark", id);
        parkRepo.deleteById(id);
    }

    // ---- Spaces ----
    @Transactional
    public SpaceResponse createSpace(SpaceRequest req) {
        ParkingPark park = parkRepo.findById(req.parkId())
                .orElseThrow(() -> new ResourceNotFoundException("ParkingPark", req.parkId()));
        ParkingSpace space = ParkingSpace.builder()
                .park(park).type(req.type())
                .status(ParkingSpace.Status.AVAILABLE).build();
        return SpaceResponse.from(spaceRepo.save(space));
    }

    public Page<SpaceResponse> listSpaces(Long parkId, Pageable pageable) {
        if (!parkRepo.existsById(parkId)) throw new ResourceNotFoundException("ParkingPark", parkId);
        return spaceRepo.findByParkId(parkId, pageable).map(SpaceResponse::from);
    }

    public List<SpaceResponse> listAvailableSpaces(Long parkId) {
        if (!parkRepo.existsById(parkId)) throw new ResourceNotFoundException("ParkingPark", parkId);
        return spaceRepo.findByParkIdAndStatus(parkId, ParkingSpace.Status.AVAILABLE)
                .stream().map(SpaceResponse::from).toList();
    }

    public SpaceResponse getSpace(Long id) {
        return SpaceResponse.from(spaceRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ParkingSpace", id)));
    }

    @Transactional
    public SpaceResponse updateSpaceStatus(Long id, SpaceStatusUpdate req) {
        ParkingSpace space = spaceRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ParkingSpace", id));
        space.setStatus(req.status());
        return SpaceResponse.from(spaceRepo.save(space));
    }

    // ---- Sensors ----
    @Transactional
    public SensorResponse createSensor(SensorRequest req) {
        ParkingSpace space = spaceRepo.findById(req.spaceId())
                .orElseThrow(() -> new ResourceNotFoundException("ParkingSpace", req.spaceId()));
        Sensor sensor = Sensor.builder()
                .space(space).status(Sensor.Status.ACTIVE).build();
        return SensorResponse.from(sensorRepo.save(sensor));
    }

    public List<SensorResponse> listSensorsBySpace(Long spaceId) {
        if (!spaceRepo.existsById(spaceId)) throw new ResourceNotFoundException("ParkingSpace", spaceId);
        return sensorRepo.findBySpaceId(spaceId).stream().map(SensorResponse::from).toList();
    }

    public List<SensorResponse> listSensors() {
        return sensorRepo.findAll().stream().map(SensorResponse::from).toList();
    }

    public List<SensorResponse> listSensorsByStatus(Sensor.Status status) {
        return sensorRepo.findByStatus(status).stream().map(SensorResponse::from).toList();
    }

    public SensorResponse getSensor(Long id) {
        return SensorResponse.from(sensorRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sensor", id)));
    }

    @Transactional
    public SensorResponse updateSensorStatus(Long id, Sensor.Status status) {
        Sensor sensor = sensorRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sensor", id));
        sensor.setStatus(status);
        return SensorResponse.from(sensorRepo.save(sensor));
    }

    @Transactional
    public SensorResponse heartbeat(Long id, HeartbeatRequest req) {
        Sensor sensor = sensorRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sensor", id));
        // If sensor was FAULT and starts sending again, recover it
        if (sensor.getStatus() == Sensor.Status.FAULT) {
            sensor.setStatus(Sensor.Status.ACTIVE);
        }
        sensor.setLastHeartbeat(OffsetDateTime.now());
        sensor.setStatus(req.status());
        return SensorResponse.from(sensorRepo.save(sensor));
    }

    @Transactional
    public SensorResponse heartbeat(Long id) {
        Sensor sensor = sensorRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sensor", id));
        if (sensor.getStatus() == Sensor.Status.FAULT) {
            sensor.setStatus(Sensor.Status.ACTIVE);
        }
        sensor.setLastHeartbeat(OffsetDateTime.now());
        return SensorResponse.from(sensorRepo.save(sensor));
    }

    @Transactional
    public void deleteSensor(Long id) {
        if (!sensorRepo.existsById(id)) throw new ResourceNotFoundException("Sensor", id);
        sensorRepo.deleteById(id);
    }

    // ---- Occupancy Events ----
    @Transactional
    public OccupancyResponse recordOccupancy(OccupancyRequest req) {
        ParkingSpace space = spaceRepo.findById(req.spaceId())
                .orElseThrow(() -> new ResourceNotFoundException("ParkingSpace", req.spaceId()));
        Sensor sensor = sensorRepo.findById(req.sensorId())
                .orElseThrow(() -> new ResourceNotFoundException("Sensor", req.sensorId()));

        if (!sensor.getSpace().getId().equals(space.getId()))
            throw new BadRequestException("Sensor does not belong to the given space");

        boolean wasOccupied = space.getStatus() == ParkingSpace.Status.OCCUPIED;
        boolean becomingAvailable = req.status() == OccupancyEvent.Status.VACANT;

        // Update space status
        space.setStatus(req.status() == OccupancyEvent.Status.OCCUPIED
                ? ParkingSpace.Status.OCCUPIED : ParkingSpace.Status.AVAILABLE);
        spaceRepo.save(space);

        // USER STORY 1: if the park was full and a spot just opened → notify drivers
        if (wasOccupied && becomingAvailable) {
            ParkingPark park = space.getPark();
            long availableCount = spaceRepo.countAvailableByPark(park.getId());
            // Only notify if this was the FIRST available spot (park was full before)
            if (availableCount == 1) {
                notificationService.notifySpotAvailable(
                        park.getId(), park.getName(), space.getId());
            }
        }

        OccupancyEvent event = OccupancyEvent.builder()
                .space(space).sensor(sensor).status(req.status()).build();
        return OccupancyResponse.from(occupancyRepo.save(event));
    }

    public Page<OccupancyResponse> getOccupancyHistory(Long spaceId, Pageable pageable) {
        if (!spaceRepo.existsById(spaceId)) throw new ResourceNotFoundException("ParkingSpace", spaceId);
        return occupancyRepo.findBySpaceIdOrderByTimestampDesc(spaceId, pageable)
                .map(OccupancyResponse::from);
    }
}
