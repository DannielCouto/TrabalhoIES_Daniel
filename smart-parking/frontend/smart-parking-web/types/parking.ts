export interface Spot {
  id: number;
  occupied: boolean;
}

export interface Park {
  id: number;
  name: string;
  address?: string;
}

export type ReservationStatus = "ACTIVE" | "COMPLETED" | "CANCELLED" | "EXPIRED";

export interface Reservation {
  id: number;
  userId?: number;
  spaceId?: number;
  spotCode: string;
  parkName: string;
  startTime: string;
  expiryTime: string;
  status: ReservationStatus;
  accessCode: string;
  createdAt?: string;
}