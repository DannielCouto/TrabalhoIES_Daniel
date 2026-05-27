export type UserRole = "driver" | "support" | "manager";

export interface User {
  id: number;
  email: string;
  role: UserRole;
  name?: string;
}
