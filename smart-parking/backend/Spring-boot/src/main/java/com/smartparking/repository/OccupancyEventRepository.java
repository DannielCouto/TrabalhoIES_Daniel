package com.smartparking.repository;
import com.smartparking.model.OccupancyEvent;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface OccupancyEventRepository extends JpaRepository<OccupancyEvent, Long> {
    Page<OccupancyEvent> findBySpaceIdOrderByTimestampDesc(Long spaceId, Pageable pageable);

    @Query("SELECT e FROM OccupancyEvent e WHERE e.space.id = :spaceId ORDER BY e.timestamp DESC LIMIT 1")
    Optional<OccupancyEvent> findLatestBySpaceId(@Param("spaceId") Long spaceId);
}
