package com.smartparking.repository;
import com.smartparking.model.Reservation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    Page<Reservation> findByUserId(Long userId, Pageable pageable);
    List<Reservation> findBySpaceIdAndStatus(Long spaceId, Reservation.Status status);

    @Query("SELECT r FROM Reservation r WHERE r.user.id = :userId AND r.status = 'ACTIVE'")
    List<Reservation> findActiveByUserId(@Param("userId") Long userId);
}
