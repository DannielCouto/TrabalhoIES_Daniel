# Meeting Minutes — 2026-04-02

**Project:** Smart Parking System  
**Date:** Thursday, April 02, 2026  
**Time:** 11:00 - 12:30  
**Location:** Aveiro / Online  

## Participants
- **Kelvin Loforte**
- **Daniel Couto**
- **João Ferreira**
- **Pedro Correia**
- **Guilherme Carreira**

## Agenda
1. Review of Iteration 2 outcomes and pending bugs.
2. Definition of Iteration 3 goals: Support Tickets.
3. Database schema updates for Reservations and Tickets.
4. UI/UX improvements for mobile responsiveness.

## Decisions
- The payment flow will use `react-credit-cards-2` for a better user experience;
- Support tickets will have an automatic priority assignment for Drivers;
- Adoption of Tailwind CSS Grid for all dashboard views to ensure responsiveness;
- Backend will use JWT for all new endpoints.

## Tasks
| Task | Assigned to | Due date | Status |
| :--- | :--- | :--- | :--- |
| **UI Design for Tickets and Payments** | Kelvin | 2026-04-05 | Done |
| **Database Migration (Tickets Table)** | Daniel | 2026-04-06 | Done |
| **Research on RabbitMQ integration** | Guilherme | 2026-04-07 | Done |
| **Initial CRUD for Reservations** | Pedro | 2026-04-07 | Done |