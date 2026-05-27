# Meeting Minutes — 2026-04-09

**Project:** Smart Parking System  
**Date:** Thursday, April 09, 2026  
**Time:** 14:00 - 15:30  
**Location:** Aveiro / Online  

## Participants
- **Kelvin Loforte**
- **Daniel Couto**
- **João Ferreira**
- **Pedro Correia**
- **Guilherme Carreira**

## Agenda
1. Progress report on Ticket System implementation.
2. Real-time updates for Parking Spots (WebSocket vs Polling).
3. Bug report: Layout breaking on mobile devices (My Tickets view).

## Decisions
- WebSocket (WS Gateway) will be used for spot occupancy to avoid excessive API polling;
- Mobile layout fix: Implement horizontal scroll on filter tabs and stack cards vertically.

## Tasks
| Task | Assigned to | Due date | Status |
| :--- | :--- | :--- | :--- |
| **Responsive TicketCard & List Fixes** | Kelvin | 2026-04-12 | Done |
| **Backend Ticket Messages Logic** | Daniel | 2026-04-13 | Done |
| **WebSocket Gateway Setup** | Guilherme | 2026-04-14 | Done |
| **Sensor Data Simulation Script** | João | 2026-04-14 | Done |
| **Payment Success Redirection Logic** | Pedro | 2026-04-14 | Done |