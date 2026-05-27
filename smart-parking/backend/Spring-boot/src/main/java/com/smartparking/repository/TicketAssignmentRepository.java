package com.smartparking.repository;
import com.smartparking.model.TicketAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface TicketAssignmentRepository extends JpaRepository<TicketAssignment, Long> {
    List<TicketAssignment> findBySupportUserId(Long userId);
    Optional<TicketAssignment> findByTicketIdAndSupportUserId(Long ticketId, Long userId);
}
