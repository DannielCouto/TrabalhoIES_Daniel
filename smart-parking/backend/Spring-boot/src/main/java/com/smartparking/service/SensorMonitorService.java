package com.smartparking.service;

import com.smartparking.model.Sensor;
import com.smartparking.repository.SensorRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;

/**
 * Runs every 2 minutes. Checks all ACTIVE sensors; if a sensor's last heartbeat
 * is older than TIMEOUT_MINUTES, marks it FAULT and alerts managers.
 *
 * USER STORY 2: "As a manager, I want to receive alerts when a sensor stops
 * sending data to intervene on the ground."
 */
@Service
@RequiredArgsConstructor
public class SensorMonitorService {

    private static final Logger log = LoggerFactory.getLogger(SensorMonitorService.class);
    private static final int TIMEOUT_MINUTES = 5;

    private final SensorRepository sensorRepository;
    private final NotificationService notificationService;

    @Scheduled(fixedDelayString = "${smartparking.sensor.monitor-interval-ms:120000}")
    @Transactional
    public void checkSensorHeartbeats() {
        OffsetDateTime threshold = OffsetDateTime.now().minusMinutes(TIMEOUT_MINUTES);

        List<Sensor> activeSensors = sensorRepository.findByStatus(Sensor.Status.ACTIVE);

        for (Sensor sensor : activeSensors) {
            // Skip sensors created recently that haven't had time to send a heartbeat yet
            boolean justCreated = sensor.getCreatedAt() != null
                    && sensor.getCreatedAt().isAfter(threshold);
            if (justCreated) continue;

            boolean timedOut = sensor.getLastHeartbeat() == null
                    || sensor.getLastHeartbeat().isBefore(threshold);

            if (timedOut) {
                sensor.setStatus(Sensor.Status.FAULT);
                sensorRepository.save(sensor);

                String parkName = "Unknown Park";
                Long spaceId = -1L;
                try {
                    parkName = sensor.getSpace().getPark().getName();
                    spaceId  = sensor.getSpace().getId();
                } catch (Exception ignored) {}

                notificationService.notifySensorOffline(sensor.getId(), spaceId, parkName);
                log.warn("Sensor #{} marked FAULT — last heartbeat: {}",
                        sensor.getId(), sensor.getLastHeartbeat());
            }
        }
    }
}
