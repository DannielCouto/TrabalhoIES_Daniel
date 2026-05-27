package com.smartparking.repository;
import com.smartparking.model.ParkingSpace;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ParkingSpaceRepository extends JpaRepository<ParkingSpace, Long> {
    Page<ParkingSpace> findByParkId(Long parkId, Pageable pageable);
    List<ParkingSpace> findByParkIdAndStatus(Long parkId, ParkingSpace.Status status);

    java.util.Optional<ParkingSpace> findBySpotNumber(Long spotNumber);

    @Query("SELECT COUNT(s) FROM ParkingSpace s WHERE s.park.id = :parkId AND s.status = 'AVAILABLE'")
    long countAvailableByPark(@Param("parkId") Long parkId);
}
