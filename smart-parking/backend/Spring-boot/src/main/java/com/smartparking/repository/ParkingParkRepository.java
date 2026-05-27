package com.smartparking.repository;
import com.smartparking.model.ParkingPark;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ParkingParkRepository extends JpaRepository<ParkingPark, Long> {}
