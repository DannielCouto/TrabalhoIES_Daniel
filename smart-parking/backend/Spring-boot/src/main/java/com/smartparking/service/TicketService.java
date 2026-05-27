package com.smartparking.service;

import com.smartparking.dto.BusinessDTOs.*;
import com.smartparking.model.*;
import com.smartparking.exception.BadRequestException;
import com.smartparking.exception.ResourceNotFoundException;
import com.smartparking.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TicketService {

    private final TicketRepository ticketRepo;
    private final TicketMessageRepository messageRepo;
    private final TicketAssignmentRepository assignmentRepo;
    private final TicketReferenceRepository referenceRepo;
    private final UserRepository userRepo;
    private final NotificationService notificationService;

    @Transactional
    public TicketResponse create(User user, TicketRequest req) {
        Ticket ticket = Ticket.builder()
                .user(user).subject(req.subject()).description(req.description())
                .status(Ticket.Status.OPEN)
                .priority(req.priority() != null ? req.priority() : Ticket.Priority.MEDIUM)
                .build();
        ticket = ticketRepo.save(ticket);

        String msg = "New ticket #" + ticket.getId() + " opened: " + ticket.getSubject();
        userRepo.findByRole(User.Role.SUPPORT_AGENT)
                .forEach(a -> notificationService.send(a, Notification.Type.TICKET_OPENED, msg));
        userRepo.findByRole(User.Role.ADMIN)
                .forEach(a -> notificationService.send(a, Notification.Type.TICKET_OPENED, msg));

        return TicketResponse.from(ticket);
    }

    public Page<TicketResponse> listForUser(Long userId, Pageable pageable) {
        return ticketRepo.findByUserId(userId, pageable).map(TicketResponse::from);
    }

    public Page<TicketResponse> listAll(Pageable pageable) {
        return ticketRepo.findAll(pageable).map(TicketResponse::from);
    }

    public Page<TicketResponse> listByStatus(Ticket.Status status, Pageable pageable) {
        return ticketRepo.findByStatus(status, pageable).map(TicketResponse::from);
    }

    public TicketResponse getById(Long id, User currentUser) {
        Ticket t = find(id);
        if (currentUser.getRole() == User.Role.CUSTOMER
                && !t.getUser().getId().equals(currentUser.getId()))
            throw new AccessDeniedException("Access denied");
        return TicketResponse.from(t);
    }

    @Transactional
    public TicketResponse updateStatus(Long id, TicketStatusUpdate req, User agent) {
        Ticket t = find(id);
        t.setStatus(req.status());
        if (req.status() == Ticket.Status.CLOSED || req.status() == Ticket.Status.RESOLVED)
            t.setClosedAt(OffsetDateTime.now());

        t = ticketRepo.save(t);

        Notification.Type notifType = req.status() == Ticket.Status.RESOLVED
                ? Notification.Type.TICKET_RESOLVED : Notification.Type.TICKET_UPDATED;
        notificationService.send(t.getUser(), notifType,
                "Your ticket #" + id + " status changed to: " + req.status());
        userRepo.findByRole(User.Role.ADMIN).stream()
                .filter(a -> !a.getId().equals(agent.getId()))
                .forEach(a -> notificationService.send(a, notifType,
                        "Ticket #" + id + " status changed to: " + req.status()));

        return TicketResponse.from(t);
    }

    @Transactional
    public MessageResponse addMessage(Long ticketId, User sender, MessageRequest req) {
        Ticket ticket = find(ticketId);
        if (sender.getRole() == User.Role.CUSTOMER
                && !ticket.getUser().getId().equals(sender.getId()))
            throw new AccessDeniedException("Access denied");

        TicketMessage msg = TicketMessage.builder()
                .ticket(ticket).sender(sender).message(req.message()).build();
        msg = messageRepo.save(msg);

        // Notify the other party
        if (!ticket.getUser().getId().equals(sender.getId()))
            notificationService.send(ticket.getUser(), Notification.Type.TICKET_UPDATED,
                    "New message on your ticket #" + ticketId);
        return MessageResponse.from(msg);
    }

    public List<MessageResponse> getMessages(Long ticketId) {
        if (!ticketRepo.existsById(ticketId)) throw new ResourceNotFoundException("Ticket", ticketId);
        return messageRepo.findByTicketIdOrderByCreatedAtAsc(ticketId)
                .stream().map(MessageResponse::from).toList();
    }

    @Transactional
    public TicketResponse updatePriority(Long id, TicketPriorityUpdate req) {
        Ticket t = find(id);
        t.setPriority(req.priority());
        return TicketResponse.from(ticketRepo.save(t));
    }

    @Transactional
    public void assignTicket(Long ticketId, TicketAssignRequest req) {
        Ticket ticket = find(ticketId);
        User agent = userRepo.findById(req.supportUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User", req.supportUserId()));
        if (agent.getRole() != User.Role.SUPPORT_AGENT && agent.getRole() != User.Role.ADMIN)
            throw new BadRequestException("User is not a support agent");

        if (assignmentRepo.findByTicketIdAndSupportUserId(ticketId, req.supportUserId()).isPresent())
            throw new BadRequestException("Ticket already assigned to this agent");

        TicketAssignment assignment = TicketAssignment.builder()
                .ticket(ticket).supportUser(agent).build();
        assignmentRepo.save(assignment);
        ticket.setStatus(Ticket.Status.IN_PROGRESS);
        ticketRepo.save(ticket);
    }

    @Transactional
    public ReferenceResponse addReference(Long ticketId, ReferenceRequest req) {
        Ticket ticket = find(ticketId);
        TicketReference ref = TicketReference.builder()
                .ticket(ticket).referenceType(req.referenceType())
                .referenceId(req.referenceId()).build();
        return ReferenceResponse.from(referenceRepo.save(ref));
    }

    public List<ReferenceResponse> getReferences(Long ticketId) {
        if (!ticketRepo.existsById(ticketId)) throw new ResourceNotFoundException("Ticket", ticketId);
        return referenceRepo.findByTicketId(ticketId).stream().map(ReferenceResponse::from).toList();
    }

    private Ticket find(Long id) {
        return ticketRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Ticket", id));
    }
}