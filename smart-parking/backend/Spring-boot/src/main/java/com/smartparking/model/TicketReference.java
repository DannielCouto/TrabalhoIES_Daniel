package com.smartparking.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "ticket_references")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TicketReference {

    public enum ReferenceType { RESERVATION, PARKING_SPACE, SENSOR }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ticket_id", nullable = false)
    private Ticket ticket;

    @Enumerated(EnumType.STRING)
    @Column(name = "reference_type", columnDefinition = "reference_type", nullable = false)
    private ReferenceType referenceType;

    @Column(name = "reference_id", nullable = false)
    private Long referenceId;
}
