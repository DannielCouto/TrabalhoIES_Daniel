package com.smartparking.repository;
import com.smartparking.model.TicketReference;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TicketReferenceRepository extends JpaRepository<TicketReference, Long> {
    List<TicketReference> findByTicketId(Long ticketId);
}
