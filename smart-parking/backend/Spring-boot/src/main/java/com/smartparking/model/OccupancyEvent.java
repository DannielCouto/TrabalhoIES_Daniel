package com.smartparking.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.OffsetDateTime;

@Entity
@Table(name = "occupancy_events")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class OccupancyEvent {

    public enum Status { OCCUPIED, VACANT }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "space_id", nullable = false)
    private ParkingSpace space;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sensor_id", nullable = false)
    private Sensor sensor;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "occupancy_status", nullable = false)
    private Status status;

    @Column(nullable = false)
    private OffsetDateTime timestamp;

    @PrePersist
    protected void onCreate() { if (this.timestamp == null) this.timestamp = OffsetDateTime.now(); }
}
