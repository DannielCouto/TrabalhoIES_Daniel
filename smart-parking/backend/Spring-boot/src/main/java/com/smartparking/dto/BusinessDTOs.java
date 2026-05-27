package com.smartparking.dto;

import com.smartparking.model.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class BusinessDTOs {

    // ---- Reservations ----
    public record ReservationRequest(@NotNull Long spaceId) {}

    public record ReservationResponse(
            Long id, Long userId, Long spaceId,
            String startTime, String expiryTime,
            Reservation.Status status, String accessCode, String createdAt,
            String parkName, String spotCode
    ) {
        public static ReservationResponse from(Reservation r) {
            ParkingSpace space = r.getSpace();
            String parkName = (space.getPark() != null) ? space.getPark().getName() : null;
            String spotCode = (space.getSpotNumber() != null)
                    ? space.getSpotNumber().toString()
                    : String.valueOf(space.getId());
            return new ReservationResponse(
                    r.getId(), r.getUser().getId(), space.getId(),
                    r.getStartTime().toString(), r.getExpiryTime().toString(),
                    r.getStatus(), r.getAccessCode(), r.getCreatedAt().toString(),
                    parkName, spotCode);
        }
    }

    // ---- Tickets ----
    public record TicketRequest(
            @NotBlank String subject,
            @NotBlank String description,
            Ticket.Priority priority
    ) {}

    public record TicketResponse(
            Long id, Long userId, String subject, String description,
            Ticket.Status status, Ticket.Priority priority,
            String createdAt, String updatedAt, String closedAt
    ) {
        public static TicketResponse from(Ticket t) {
            return new TicketResponse(
                    t.getId(), t.getUser().getId(), t.getSubject(), t.getDescription(),
                    t.getStatus(), t.getPriority(),
                    t.getCreatedAt().toString(), t.getUpdatedAt().toString(),
                    t.getClosedAt() != null ? t.getClosedAt().toString() : null);
        }
    }

    public record TicketStatusUpdate(@NotNull Ticket.Status status) {}

    public record TicketPriorityUpdate(@NotNull Ticket.Priority priority) {}

    public record TicketAssignRequest(@NotNull Long supportUserId) {}

    // ---- Ticket Messages ----
    public record MessageRequest(@NotBlank String message) {}

    public record MessageResponse(
            Long id, Long ticketId, Long senderId,
            String message, String createdAt
    ) {
        public static MessageResponse from(TicketMessage m) {
            return new MessageResponse(m.getId(), m.getTicket().getId(),
                    m.getSender().getId(), m.getMessage(), m.getCreatedAt().toString());
        }
    }

    // ---- Ticket References ----
    public record ReferenceRequest(
            @NotNull TicketReference.ReferenceType referenceType,
            @NotNull Long referenceId
    ) {}

    public record ReferenceResponse(
            Long id, Long ticketId,
            TicketReference.ReferenceType referenceType, Long referenceId
    ) {
        public static ReferenceResponse from(TicketReference r) {
            return new ReferenceResponse(r.getId(), r.getTicket().getId(),
                    r.getReferenceType(), r.getReferenceId());
        }
    }

    // ---- Notifications ----
    public record NotificationResponse(
            Long id, Long userId, Notification.Type type,
            String message, boolean isRead, String createdAt
    ) {
        public static NotificationResponse from(Notification n) {
            return new NotificationResponse(n.getId(), n.getUser().getId(),
                    n.getType(), n.getMessage(), n.isRead(), n.getCreatedAt().toString());
        }
    }

    public record UnreadCount(long count) {}
}