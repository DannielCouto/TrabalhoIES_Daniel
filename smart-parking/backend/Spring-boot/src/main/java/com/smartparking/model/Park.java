package com.smartparking.model;

import jakarta.persistence.*;
import java.util.List;

@Entity
public class Park {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @OneToMany
    private List<Spot> spots;

    public Long getId() { return id; }
    public String getName() { return name; }
    public List<Spot> getSpots() { return spots; }

    public void setName(String name) { this.name = name; }
    public void setSpots(List<Spot> spots) { this.spots = spots; }
}