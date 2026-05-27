package com.smartparking.repository;
import com.smartparking.model.Sensor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SensorRepository extends JpaRepository<Sensor, Long> {
    List<Sensor> findByStatus(Sensor.Status status);
    List<Sensor> findBySpaceId(Long spaceId);

    java.util.Optional<Sensor> findByExternalId(Long externalId);
}
