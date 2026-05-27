package com.smartparking.service;

import com.smartparking.model.Park;
import com.smartparking.repository.ParkRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ParkService {

    private final ParkRepository repo;

    public ParkService(ParkRepository repo) {
        this.repo = repo;
    }

    public List<Park> getAll() {
        return repo.findAll();
    }
}