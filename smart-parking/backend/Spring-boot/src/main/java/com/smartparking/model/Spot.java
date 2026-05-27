package com.smartparking.model;

import jakarta.persistence.*;

@Entity
public class Spot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private boolean occupied;
    @Transient
    private Long sensorId;

    @Transient
    private Long parkId;

    public Spot() {}

    public Spot(boolean occupied) {
        this.occupied = occupied;
    }

    public Spot(Long id, boolean occupied) {
        this.id = id;
        this.occupied = occupied;
    }

    public Long getSensorId() { return sensorId; }
    public void setSensorId(Long sensorId) { this.sensorId = sensorId; }

    public Long getParkId() { return parkId; }
    public void setParkId(Long parkId) { this.parkId = parkId; }

    public Long getId() { return id; }
    public boolean isOccupied() { return occupied; }

    public void setOccupied(boolean occupied) {
        this.occupied = occupied;
    }
}