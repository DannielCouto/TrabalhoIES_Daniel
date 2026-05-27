# Smart Parking Web - Frontend Documentation
This is a Next.js project bootstrapped with create-next-app. It serves as the primary interface for the Smart Parking System, allowing users to manage reservations and support tickets in real-time.

---

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

## Project Structure
The project follows a modular architecture using the Next.js App Router.

```text
frontend/smart-parking-web/
├── app/                        # Next.js App Router
│   ├── dashboard/              # Dashboard Shell
│   │   ├── analytics/          # Data visualization & reports
│   │   ├── park/               # Real-time Parking Map & Selection
│   │   ├── sensors/            # Sensor management and monitoring
│   │   ├── tickets/            # Support Ticket Management
│   │   ├── layout.tsx          # Shared Dashboard Layout (Sidebar/Header)
│   │   └── page.tsx            # Main Analytics Overview
│   ├── login/                  # Authentication
│   ├── layout.tsx              # Root Layout
│   └── page.tsx                # Landing Page
├── components/                 # Reusable UI Components
│   ├── dashboard/              # StatsCards and Overview components
│   ├── layout/                 # Sidebar and Navigation
│   ├── parking/                # Parking spots, Filters, and Reservation Modals
│   ├── tickets/                # Ticket Cards, Forms, and Details
│   └── ui/                     # Base Atomic Components (Buttons, Inputs, Cards)
├── services/                   # Business Logic & Infrastructure
│   ├── api.ts                  # Axios/Fetch configuration
│   ├── mock.ts                 # Local development data (Mocking)
│   └── websocket.ts            # Real-time sensor synchronization
├── types/                      # TypeScript Definitions & Interfaces
│   ├── parking.ts              # Spot and Reservation types
│   ├── ticket.ts               # Support ticket types
│   └── user.ts                 # User and Profile types
└── public/                     # Static assets (images, icons)
```

---

## Frontend Component Documentation

### 1. Component Tree
The UI is built as a hierarchy of components. Pages act as *Smart Components* (fetching data), while the 'components/' folder contains Dumb/Presentational Components.

```text
RootLayout
└── DashboardLayout
    ├── Sidebar (Navigation & Toggle)
    ├── Header (User Profile & Notifications)
    └── Page Content
        ├── ParkPage -> [ParkFilters, ParkingSpot, ReservationModal]
        └── TicketsPage -> [TicketCard, TicketForm, TicketDetails]
```

### 2. Props and State Management
- **Local State:** Managed via React useState for UI triggers (modals, form inputs, ticket selection).

- **Global Layout:** The dashboard/layout.tsx manages the responsive state of the sidebar and shared navigation.

- **Real-time State:** Integrated with services/websocket.ts to update parking spot statuses (free, occupied, reserved) without manual refreshing.

- **Data Flow:** Uses a "Mock-First" approach. Data is imported from services/mock.ts to ensure UI stability before final API integration.

### 3. Reusable Components Library
- **StatsCard:** Generic card for displaying metrics with icons (Occupancy, Revenue, Sensors).
- **ParkingSpot:** Interactive component with dynamic styling based on sensor data.
- **TicketCard:** Summarized view of support requests with priority-based color coding.
- **UI Kit:** Custom-built atomic components (button.tsx, input.tsx, card.tsx) using **Tailwind CSS** for consistent design.

---

## Implementation Progress (Current Tasks)
- Dashboard UI: Responsive design for mobile and desktop.
- Parking Lots View: List of spots with real-time status indicators.
- Support & Tickets: Management interface with form and detail modals.
- Booking Flow: Slot selection and visual confirmation.
- User Profile: Profile visualization and booking history.
- Backend Connection: Consuming /api/stats and /api/revenue.

---

## Services & Integration
- **WebSocket Service:** Located in services/websocket.ts. It connects to the backend sensor events to update the UI instantly.
- **API Service:** services/api.ts handles standard HTTP requests.
- **Mock Service:** services/mock.ts provides centralized dummy data for development and testing.

---

## Learn More
To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
- [Tailwind CSS](https://tailwindcss.com/docs) - get started with Tailwind CSS
- [Lucide React Icons](https://lucide.dev/) - beautiful and consistent icons.

--- 

**Note:** This documentation refers specifically to the frontend feature branch. Integration with Manager and Customer modules is handled via cross-branch merges.
