package com.smartparking.repository;

import com.smartparking.model.Park;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ParkRepository extends JpaRepository<Park, Long> {
}