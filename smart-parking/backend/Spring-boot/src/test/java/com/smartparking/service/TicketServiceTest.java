package com.smartparking.service;

import com.smartparking.dto.BusinessDTOs.*;
import com.smartparking.model.*;
import com.smartparking.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TicketServiceTest {

    @Mock TicketRepository ticketRepo;
    @Mock TicketMessageRepository messageRepo;
    @Mock TicketAssignmentRepository assignmentRepo;
    @Mock TicketReferenceRepository referenceRepo;
    @Mock UserRepository userRepo;
    @Mock NotificationService notificationService;

    @InjectMocks TicketService ticketService;

    private User customer() {
        return User.builder().id(1L).role(User.Role.CUSTOMER)
                .email("c@test.com").passwordHash("x").build();
    }
    private User agent() {
        return User.builder().id(2L).role(User.Role.SUPPORT_AGENT)
                .email("a@test.com").passwordHash("x").build();
    }
    private User admin() {
        return User.builder().id(3L).role(User.Role.ADMIN)
                .email("m@test.com").passwordHash("x").build();
    }
    private Ticket savedTicket(User owner) {
        Ticket t = Ticket.builder().id(10L).user(owner).subject("Broken gate")
                .description("desc").status(Ticket.Status.OPEN)
                .priority(Ticket.Priority.MEDIUM).build();
        t.setCreatedAt(OffsetDateTime.now());
        t.setUpdatedAt(OffsetDateTime.now());
        return t;
    }

    @Test
    void create_notifiesSupportAgentsAndAdmins() {
        User customer = customer();
        User agent    = agent();
        User admin    = admin();
        Ticket saved  = savedTicket(customer);

        when(ticketRepo.save(any(Ticket.class))).thenReturn(saved);
        when(userRepo.findByRole(User.Role.SUPPORT_AGENT)).thenReturn(List.of(agent));
        when(userRepo.findByRole(User.Role.ADMIN)).thenReturn(List.of(admin));

        ticketService.create(customer, new TicketRequest("Broken gate", "desc", null));

        verify(notificationService).send(eq(agent), eq(Notification.Type.TICKET_OPENED), contains("#10"));
        verify(notificationService).send(eq(admin),  eq(Notification.Type.TICKET_OPENED), contains("#10"));
    }

    @Test
    void updateStatus_notifiesCustomerAndAdmins() {
        User customer = customer();
        User admin    = admin();
        User agent    = agent();
        Ticket ticket = savedTicket(customer);

        when(ticketRepo.findById(10L)).thenReturn(Optional.of(ticket));
        when(ticketRepo.save(any())).thenReturn(ticket);
        when(userRepo.findByRole(User.Role.ADMIN)).thenReturn(List.of(admin));

        ticketService.updateStatus(10L, new TicketStatusUpdate(Ticket.Status.IN_PROGRESS), agent);

        verify(notificationService).send(eq(customer), eq(Notification.Type.TICKET_UPDATED), contains("#10"));
        verify(notificationService).send(eq(admin),    eq(Notification.Type.TICKET_UPDATED), contains("#10"));
    }

    @Test
    void updateStatus_usesTicketResolvedTypeWhenResolved() {
        User customer = customer();
        User admin    = admin();
        Ticket ticket = savedTicket(customer);

        when(ticketRepo.findById(10L)).thenReturn(Optional.of(ticket));
        when(ticketRepo.save(any())).thenReturn(ticket);
        when(userRepo.findByRole(User.Role.ADMIN)).thenReturn(List.of(admin));

        ticketService.updateStatus(10L, new TicketStatusUpdate(Ticket.Status.RESOLVED), agent());

        verify(notificationService).send(eq(customer), eq(Notification.Type.TICKET_RESOLVED), contains("#10"));
        verify(notificationService).send(eq(admin),    eq(Notification.Type.TICKET_RESOLVED), contains("#10"));
    }
}
