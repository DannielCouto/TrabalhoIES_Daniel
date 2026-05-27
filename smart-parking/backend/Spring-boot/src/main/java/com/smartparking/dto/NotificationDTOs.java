package com.smartparking.dto;

import com.smartparking.model.Notification;

public class NotificationDTOs {

    public record NotificationResponse(
            Long id,
            Notification.Type type,
            String message,
            boolean isRead,
            String createdAt
    ) {
        public static NotificationResponse from(Notification notification) {
            return new NotificationResponse(
                    notification.getId(),
                    notification.getType(),
                    notification.getMessage(),
                    notification.isRead(),
                    notification.getCreatedAt() != null ? notification.getCreatedAt().toString() : null
            );
        }
    }

    public record UnreadCountResponse(long count) {}
}