package com.smartparking.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "notifications")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Notification {

    public enum Type {
        // Existing types
        RESERVATION_CREATED, RESERVATION_EXPIRING, RESERVATION_CANCELLED,
        TICKET_OPENED, TICKET_UPDATED, TICKET_RESOLVED, SYSTEM,
        // New types for the user stories
        SPOT_AVAILABLE,      // US: driver gets alerted when a spot opens in a full park
        SENSOR_OFFLINE       // US: manager gets alerted when a sensor stops sending data
    }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Type type;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Column(name = "is_read", nullable = false)
    private boolean isRead;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    protected void onCreate() { this.createdAt = OffsetDateTime.now(); }
}
