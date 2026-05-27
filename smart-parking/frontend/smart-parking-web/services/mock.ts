import { Ticket, TicketMessage } from "@/types/ticket";
import { Reservation } from "@/types/parking"; 

export const mockTickets: Ticket[] = [
  {
    id: 1,
    userId: 2,
    subject: "Spot 5 shows occupied but is empty",
    description: "I arrived at spot 5 in Central Park and it shows as occupied on the app, but the spot is physically empty. My reservation was rejected because of this.",
    status: "OPEN",
    priority: "HIGH",
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
  },
  {
    id: 2,
    userId: 3,
    subject: "Unable to cancel my reservation",
    description: "I tried to cancel reservation #42 but the app throws an error every time. I need to cancel it urgently.",
    status: "IN_PROGRESS",
    priority: "MEDIUM",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: 3,
    userId: 4,
    subject: "Access code not working at barrier",
    description: "My access code ABC12345 is not opening the barrier at University Parking. I have a valid reservation from 10:00 to 12:00.",
    status: "RESOLVED",
    priority: "URGENT",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    closedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id: 4,
    userId: 5,
    subject: "Double charged for same reservation",
    description: "I was charged twice for reservation #87. Please refund the duplicate payment as soon as possible.",
    status: "OPEN",
    priority: "URGENT",
    createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: 5,
    userId: 6,
    subject: "App crashes when selecting a spot",
    description: "Every time I try to select spot 12 in University Parking the app crashes. I have tried on both Android and iPhone.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString(),
  },
  {
    id: 6,
    userId: 2,
    subject: "Reservation expired too early",
    description: "My reservation was supposed to last until 14:00 but it expired at 13:30. I was fined for staying in the spot.",
    status: "CLOSED",
    priority: "MEDIUM",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    closedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
];

export const mockMessages: Record<number, TicketMessage[]> = {
  1: [
    { id: 1, ticketId: 1, senderId: 2, message: "I arrived at spot 5 in Central Park and it shows as occupied on the app, but the spot is physically empty.", createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString() },
  ],
  2: [
    { id: 2, ticketId: 2, senderId: 3, message: "I tried to cancel reservation #42 but the app throws an error every time.", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() },
    { id: 3, ticketId: 2, senderId: 99, message: "Hi, we are looking into this issue. Can you tell us what error message you see exactly?", createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString() },
  ],
  3: [
    { id: 4, ticketId: 3, senderId: 4, message: "My access code ABC12345 is not opening the barrier.", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString() },
    { id: 5, ticketId: 3, senderId: 99, message: "We have reset the barrier system. Please try your code again.", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString() },
    { id: 6, ticketId: 3, senderId: 4, message: "It is working now, thank you!", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString() },
  ],
  4: [
    { id: 7, ticketId: 4, senderId: 5, message: "I was charged twice for reservation #87. Please refund the duplicate payment.", createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString() },
  ],
  5: [
    { id: 8, ticketId: 5, senderId: 6, message: "Every time I try to select spot 12 in University Parking the app crashes.", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString() },
    { id: 9, ticketId: 5, senderId: 99, message: "Thank you for reporting this. We are investigating the issue with spot 12. Which OS version are you using?", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString() },
  ],
  6: [
    { id: 10, ticketId: 6, senderId: 2, message: "My reservation expired 30 minutes early and I was fined.", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString() },
    { id: 11, ticketId: 6, senderId: 99, message: "We have reviewed your reservation and confirmed the error. A refund for the fine has been issued.", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 25).toISOString() },
    { id: 12, ticketId: 6, senderId: 2, message: "Thank you for resolving this so quickly.", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString() },
  ],
};
// Um mock de exemplo para teste
export const ACTIVE_RESERVATION = {
  id: "RES-2025-0492",
  spotCode: "A-12",
  level: "Piso 1",
  pin: "8842",
  expiresIn: 24,
};

export const SUPPORT_TICKETS = [
  {
    id: "ticket-1",
    title: "Sensor showing incorrect occupancy",
    description: "Spot 205 shows as occupied but is actually empty",
    priority: "High" as const, 
    status: "Open" as const,
    spot: "spot-park-1-205",
    sensor: "sensor-park-1-205",
    created: "07/05/2026 at 16:19",
    updated: "07/05/2026 at 16:19",
  },
  {
    id: "ticket-2",
    title: "EV charger not working",
    description: "The EV charging station at spot 312 is not functioning",
    priority: "Medium" as const,
    status: "In Progress" as const,
    spot: "spot-park-1-312",
    created: "07/05/2026 at 15:19",
    updated: "07/05/2026 at 16:49",
  },
  {
    id: "ticket-3",
    title: "EV charger not working",
    description: "The EV charging station at spot 318 is not functioning",
    priority: "High" as const,
    status: "In Progress" as const,
    spot: "spot-park-1-313",
    created: "07/05/2026 at 15:19",
    updated: "08/05/2026 at 16:49",
  },
  {
    id: "ticket-4",
    title: "Sensor showing incorrect occupancy",
    description: "Spot 204 shows as occupied but is actually empty",
    priority: "Medium" as const, 
    status: "In Progress" as const,
    spot: "spot-park-1-204",
    sensor: "sensor-park-1-204",
    created: "07/04/2026 at 16:19",
    updated: "07/05/2026 at 16:19",
  }
];

// Mock notifications — no import needed, inline the type
export const mockNotifications = [
  {
    id: 1,
    type: "SPOT_AVAILABLE" as const,
    message: "A spot just became available at Central Park (Space #3). Book now before it's taken!",
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
  },
  {
    id: 2,
    type: "SENSOR_OFFLINE" as const,
    message: "⚠ Sensor #4 (Space #4, University Parking) has stopped sending data. Please inspect the sensor.",
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
  },
  {
    id: 3,
    type: "RESERVATION_CREATED" as const,
    message: "Your reservation #12 is confirmed. Access code: XYZ98765",
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
  },
  {
    id: 4,
    type: "TICKET_UPDATED" as const,
    message: "Your ticket #2 status changed to: IN_PROGRESS",
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
];

export const MOCK_RESERVATIONS: Reservation[] = [
  {
    id: 9921,
    spotCode: "A-05",
    parkName: "Central Park",
    startTime: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    expiryTime: new Date(Date.now() - 1000 * 60 * 60 * 23).toISOString(),
    status: "COMPLETED",
    accessCode: "MOCK0001",
  },
  {
    id: 8812,
    spotCode: "B-12",
    parkName: "University Parking",
    startTime: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    expiryTime: new Date(Date.now() - 1000 * 60 * 60 * 47).toISOString(),
    status: "CANCELLED",
    accessCode: "MOCK0002",
  },
  {
    id: 9931,
    spotCode: "A-06",
    parkName: "Central Park",
    startTime: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    expiryTime: new Date(Date.now() - 1000 * 60 * 60 * 23).toISOString(),
    status: "COMPLETED",
    accessCode: "MOCK0003",
  },
  {
    id: 8813,
    spotCode: "B-13",
    parkName: "University Parking",
    startTime: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    expiryTime: new Date(Date.now() - 1000 * 60 * 60 * 47).toISOString(),
    status: "COMPLETED",
    accessCode: "MOCK0004",
  }
];
