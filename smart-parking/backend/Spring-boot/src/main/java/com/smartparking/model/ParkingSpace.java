package com.smartparking.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.OffsetDateTime;

@Entity
@Table(name = "parking_spaces")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ParkingSpace {

    public enum Type   { STANDARD, HANDICAPPED, ELECTRIC, VIP }
    public enum Status { AVAILABLE, OCCUPIED, MAINTENANCE, RESERVED }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "park_id", nullable = false)
    private ParkingPark park;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "VARCHAR(32)", nullable = false)
    private Type type;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "VARCHAR(32)", nullable = false)
    private Status status;

    @Column(name = "spot_number", unique = true)
    private Long spotNumber;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    protected void onCreate() { this.createdAt = OffsetDateTime.now(); }
}
