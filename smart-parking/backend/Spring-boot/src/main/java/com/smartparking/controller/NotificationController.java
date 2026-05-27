package com.smartparking.controller;

import com.smartparking.dto.NotificationDTOs.NotificationResponse;
import com.smartparking.dto.NotificationDTOs.UnreadCountResponse;
import com.smartparking.model.Notification;
import com.smartparking.model.User;
import com.smartparking.repository.NotificationRepository;
import com.smartparking.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:3000")
public class NotificationController {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationController(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<Page<NotificationResponse>> listNotifications(Pageable pageable) {
        User user = currentUser();
        Page<NotificationResponse> notifications = notificationRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId(), pageable)
                .map(NotificationResponse::from);
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/unread-count")
    public ResponseEntity<UnreadCountResponse> unreadCount() {
        User user = currentUser();
        return ResponseEntity.ok(new UnreadCountResponse(notificationRepository.countByUserIdAndIsReadFalse(user.getId())));
    }

    @PatchMapping("/{id}/read")
    @Transactional
    public ResponseEntity<?> markAsRead(@PathVariable Long id) {
        User user = currentUser();
        return notificationRepository.findByIdAndUserId(id, user.getId())
                .map(notification -> {
                    notification.setRead(true);
                    Notification saved = notificationRepository.save(notification);
                    return ResponseEntity.ok((Object) NotificationResponse.from(saved));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body("Notification not found"));
    }

    @PatchMapping("/read-all")
    @Transactional
    public ResponseEntity<UnreadCountResponse> markAllAsRead() {
        User user = currentUser();
        List<Notification> unreadNotifications = notificationRepository.findByUserIdAndIsReadFalse(user.getId());
        unreadNotifications.forEach(notification -> notification.setRead(true));
        notificationRepository.saveAll(unreadNotifications);
        return ResponseEntity.ok(new UnreadCountResponse(unreadNotifications.size()));
    }

    private User currentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }
}