package com.smartparking.service;

import com.smartparking.model.Notification;
import com.smartparking.model.Notification.Type;
import com.smartparking.model.User;
import com.smartparking.repository.NotificationRepository;
import com.smartparking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Send a notification to a specific user.
     * Persists it to the database AND pushes it via WebSocket so the
     * browser receives it in real-time without polling.
     */
    @Transactional
    public Notification send(User user, Type type, String message) {
        Notification n = Notification.builder()
                .user(user)
                .type(type)
                .message(message)
                .isRead(false)
                .build();
        n = notificationRepository.save(n);

        // Push to the user's personal WebSocket topic
        // Frontend subscribes to /topic/notifications/{userId}
        try {
            messagingTemplate.convertAndSend(
                    "/topic/notifications/" + user.getId(), n);
        } catch (Exception e) {
            log.warn("WebSocket push failed for user {}: {}", user.getId(), e.getMessage());
        }

        log.info("Notification [{}] sent to user {}: {}", type, user.getId(), message);
        return n;
    }

    /**
     * USER STORY 1 — Driver alert: spot became available in a previously full park.
     *
     * Called when a space transitions from OCCUPIED → AVAILABLE.
     * Notifies all CUSTOMER users who have ever reserved in that park
     * (in a real system you'd track a "waiting list"; here we notify all drivers).
     */
    @Transactional
    public void notifySpotAvailable(Long parkId, String parkName, Long spaceId) {
        List<User> drivers = userRepository.findByRole(User.Role.CUSTOMER);
        String message = String.format(
                "A spot just became available at %s (Space #%d). Book now before it's taken!",
                parkName, spaceId);

        for (User driver : drivers) {
            send(driver, Type.SPOT_AVAILABLE, message);
        }
        log.info("Sent SPOT_AVAILABLE to {} drivers for park '{}'", drivers.size(), parkName);
    }

    /**
     * USER STORY 2 — Manager alert: a sensor has gone offline.
     *
     * Called when a sensor's last heartbeat exceeds the timeout threshold.
     * Notifies all ADMIN users.
     */
    @Transactional
    public void notifySensorOffline(Long sensorId, Long spaceId, String parkName) {
        List<User> managers = userRepository.findByRole(User.Role.ADMIN);
        String message = String.format(
                "⚠ Sensor #%d (Space #%d, %s) has stopped sending data. Please inspect the sensor.",
                sensorId, spaceId, parkName);

        for (User manager : managers) {
            send(manager, Type.SENSOR_OFFLINE, message);
        }
        log.warn("Sent SENSOR_OFFLINE alert to {} managers for sensor #{}", managers.size(), sensorId);
    }
}
