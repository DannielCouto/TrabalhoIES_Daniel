package com.smartparking.service;

import com.smartparking.dto.BusinessDTOs.*;
import com.smartparking.model.*;
import com.smartparking.exception.BadRequestException;
import com.smartparking.exception.ConflictException;
import com.smartparking.exception.ResourceNotFoundException;
import com.smartparking.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReservationService {

    private final ReservationRepository reservationRepo;
    private final ParkingSpaceRepository spaceRepo;
    private final NotificationService notificationService;
    private final UserRepository userRepo;

    private static final String CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    @Transactional
    public ReservationResponse create(User currentUser, ReservationRequest req) {
        OffsetDateTime startTime = OffsetDateTime.now();
        OffsetDateTime expiryTime = startTime.plusMinutes(15);

        ParkingSpace space = spaceRepo.findById(req.spaceId())
                .or(() -> spaceRepo.findBySpotNumber(req.spaceId()))
                .orElseThrow(() -> new ResourceNotFoundException("ParkingSpace", req.spaceId()));

        // Expire any reservations whose 15-minute window has passed
        List<Reservation> allActive = reservationRepo.findBySpaceIdAndStatus(
                space.getId(), Reservation.Status.ACTIVE);
        List<Reservation> toExpire = allActive.stream()
                .filter(r -> r.getExpiryTime().isBefore(startTime))
                .toList();
        if (!toExpire.isEmpty()) {
            toExpire.forEach(r -> r.setStatus(Reservation.Status.EXPIRED));
            reservationRepo.saveAll(toExpire);
        }
        List<Reservation> active = allActive.stream()
                .filter(r -> !r.getExpiryTime().isBefore(startTime))
                .toList();

        // If all reservations expired and space is stuck as RESERVED, reset it
        if (active.isEmpty() && space.getStatus() == ParkingSpace.Status.RESERVED) {
            space.setStatus(ParkingSpace.Status.AVAILABLE);
            spaceRepo.save(space);
        }

        if (space.getStatus() != ParkingSpace.Status.AVAILABLE)
            throw new ConflictException("Space is not available");

        if (!active.isEmpty())
            throw new ConflictException("Space already has an active reservation");

        String code = generateAccessCode();
        Reservation reservation = Reservation.builder()
                .user(currentUser).space(space)
                .startTime(startTime).expiryTime(expiryTime)
                .status(Reservation.Status.ACTIVE).accessCode(code).build();

        space.setStatus(ParkingSpace.Status.RESERVED);
        spaceRepo.save(space);
        reservation = reservationRepo.save(reservation);

        // Notify user
        sendNotification(currentUser, Notification.Type.RESERVATION_CREATED,
                "Your reservation #" + reservation.getId() + " is confirmed. Access code: " + code);

        return ReservationResponse.from(reservation);
    }

    @Transactional(readOnly = true)
    public Page<ReservationResponse> listForUser(Long userId, Pageable pageable) {
        return reservationRepo.findByUserId(userId, pageable).map(ReservationResponse::from);
    }

    @Transactional(readOnly = true)
    public java.util.Optional<ReservationResponse> getActiveForUser(Long userId) {
        List<Reservation> active = reservationRepo.findActiveByUserId(userId);
        return active.isEmpty() ? java.util.Optional.empty()
                : java.util.Optional.of(ReservationResponse.from(active.get(0)));
    }

    @Transactional(readOnly = true)
    public ReservationResponse getById(Long id, User currentUser) {
        Reservation r = reservationRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation", id));
        if (!r.getUser().getId().equals(currentUser.getId())
                && currentUser.getRole() != User.Role.ADMIN)
            throw new org.springframework.security.access.AccessDeniedException("Access denied");
        return ReservationResponse.from(r);
    }

    @Transactional
    public ReservationResponse cancel(Long id, User currentUser) {
        Reservation r = reservationRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation", id));
        if (!r.getUser().getId().equals(currentUser.getId())
                && currentUser.getRole() != User.Role.ADMIN)
            throw new org.springframework.security.access.AccessDeniedException("Access denied");
        if (r.getStatus() != Reservation.Status.ACTIVE)
            throw new BadRequestException("Only active reservations can be cancelled");

        r.setStatus(Reservation.Status.CANCELLED);
        ParkingSpace space = r.getSpace();
        space.setStatus(ParkingSpace.Status.AVAILABLE);
        spaceRepo.save(space);

        sendNotification(currentUser, Notification.Type.RESERVATION_CANCELLED,
                "Reservation #" + id + " has been cancelled.");

        ParkingPark park = space.getPark();
        notificationService.notifySpotAvailable(park.getId(), park.getName(), space.getId());

        return ReservationResponse.from(reservationRepo.save(r));
    }

    private void sendNotification(User user, Notification.Type type, String message) {
        notificationService.send(user, type, message);
    }

    private String generateAccessCode() {
        StringBuilder sb = new StringBuilder(8);
        for (int i = 0; i < 8; i++) sb.append(CHARS.charAt(RANDOM.nextInt(CHARS.length())));
        return sb.toString();
    }
}