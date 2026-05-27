package com.smartparking.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.OffsetDateTime;

@Entity
@Table(name = "reservations")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Reservation {

    public enum Status { ACTIVE, COMPLETED, CANCELLED, EXPIRED }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "space_id", nullable = false)
    private ParkingSpace space;

    @Column(name = "start_time", nullable = false)
    private OffsetDateTime startTime;

    @Column(name = "expiry_time", nullable = false)
    private OffsetDateTime expiryTime;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "reservation_status", nullable = false)
    private Status status;

    @Column(name = "access_code", nullable = false, length = 10)
    private String accessCode;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    protected void onCreate() { this.createdAt = OffsetDateTime.now(); }
}
