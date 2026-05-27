package com.smartparking.controller;

import com.smartparking.dto.BusinessDTOs.*;
import com.smartparking.model.Ticket;
import com.smartparking.model.User;
import com.smartparking.service.TicketService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/tickets")
@RequiredArgsConstructor
public class TicketController {

    private final TicketService ticketService;

    @PostMapping
    public ResponseEntity<TicketResponse> create(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody TicketRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ticketService.create(user, req));
    }

    @GetMapping("/my")
    public ResponseEntity<Page<TicketResponse>> myTickets(
            @AuthenticationPrincipal User user,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ticketService.listForUser(user.getId(), pageable));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPPORT_AGENT')")
    public ResponseEntity<Page<TicketResponse>> listAll(
            @RequestParam(required = false) Ticket.Status status,
            @PageableDefault(size = 20) Pageable pageable) {
        Page<TicketResponse> page = status != null
                ? ticketService.listByStatus(status, pageable)
                : ticketService.listAll(pageable);
        return ResponseEntity.ok(page);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TicketResponse> get(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ticketService.getById(id, user));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPPORT_AGENT')")
    public ResponseEntity<TicketResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody TicketStatusUpdate req,
            @AuthenticationPrincipal User agent) {
        return ResponseEntity.ok(ticketService.updateStatus(id, req, agent));
    }

    @PatchMapping("/{id}/priority")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPPORT_AGENT')")
    public ResponseEntity<TicketResponse> updatePriority(
            @PathVariable Long id,
            @Valid @RequestBody TicketPriorityUpdate req) {
        return ResponseEntity.ok(ticketService.updatePriority(id, req));
    }

    @PostMapping("/{id}/messages")
    public ResponseEntity<MessageResponse> addMessage(
            @PathVariable Long id,
            @AuthenticationPrincipal User user,
            @Valid @RequestBody MessageRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ticketService.addMessage(id, user, req));
    }

    @GetMapping("/{id}/messages")
    public ResponseEntity<List<MessageResponse>> getMessages(@PathVariable Long id) {
        return ResponseEntity.ok(ticketService.getMessages(id));
    }

    @PostMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPPORT_AGENT')")
    public ResponseEntity<Void> assign(
            @PathVariable Long id,
            @Valid @RequestBody TicketAssignRequest req) {
        ticketService.assignTicket(id, req);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/references")
    public ResponseEntity<ReferenceResponse> addReference(
            @PathVariable Long id,
            @Valid @RequestBody ReferenceRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ticketService.addReference(id, req));
    }

    @GetMapping("/{id}/references")
    public ResponseEntity<List<ReferenceResponse>> getReferences(@PathVariable Long id) {
        return ResponseEntity.ok(ticketService.getReferences(id));
    }
}