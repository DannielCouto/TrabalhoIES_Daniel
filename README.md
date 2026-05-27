# Smart Parking Web Application

---

## **Smart Parking – Intelligent Parking Management Platform**

The **Smart Parking Web Application** is an enterprise-grade, multi-layer platform designed to integrate occupancy and vehicle detection sensor data in order to optimize parking space allocation.

The system collects **real-time data streams from distributed sensors (simulated digital twins)**, processes and stores the information centrally, and exposes a **RESTful API** to support a dynamic web interface.

The platform enables **drivers, park managers and support teams** to monito parking availability, detect events and analyse usage statistics.

---

## Table of Contents
- Project Abstract
- Core Features
- User Stories
- Functional Requirements
- Non-Functional Requirements
- System Architecture
- Technology Stack
- Project Team
- Project Bookmarks
- Running the Project
- Iteration Tracking
- Project Goals
- Status

---

### Project Abstract
The Smart Parking platform aims to improve urban parking management by integrating **sensor-based occupancy detection with a real-time web platform**.

The system architecture follows an enterprise multi-layer design consisting of:
- Data ingestion layer (sensor data streams)
- Messaging layer
- Backend processing services
- Persistence layer
- Web presentation layer

This approach enables **real-time monitoring, event detection and historical analytics**.

### Core Features

- Real-time parking occupancy monitoring  
- Vehicle entry and exit detection  
- Historical data visualization and analytics  
- Event detection (e.g., parking full alerts)  
- REST API for system integration  
- Container-based deployment (Docker)  
- CI/CD-ready architecture  

The solution follows a **multi-layer enterprise architecture**, including data ingestion, processing, persistence, and presentation layers.

### User Stories

| ID | Role | Description |
|:---|:---:|:---|
| **US01** | Driver | As a driver, I want to see in real time which places are available in a park so as not to waste time searching. |
| **US02** | Driver | As a driver, I want to receive an alert when a place is available in a full park to be notified automatically. |
| **US03** | Driver | As a driver, I want my location data not to be stored after the session to protect my privacy. |
| **US04** | Driver | As a driver, I want my license plate not to be kept after leaving the park to protect my identity. |
| **US05** | Driver | As a driver, I want to report a sensor with incorrect data to help keep the system reliable. |
| **US06** | Manager/Admin | As a manager, I want to see a dashboard with the real-time occupation of all places to monitor the park. |
| **US07** | Manager/Admin | As a manager, I want to see hourly/day occupation statistics to understand usage patterns. |
| **US08** | Manager/Admin | As a manager, I want to see the state of all sensors in real time to detect failures quickly. |
| **US09** | Manager/Admin | As a manager, I want to receive alerts when a sensor stops sending data to intervene on the ground. |
| **US10** | Manager/Admin | As a manager, I want to add/remove places and parks from the system to reflect physical changes in space. |
| **US11** | Customer Support | As a customer support, I want to see tickets opened by drivers to respond to reported problems. |
| **US12** | Customer Support | As a customer support, I want to access the customer's file to consult their history and contact details when solving a ticket. |

---
### FUNCTIONAL REQUIREMENTS
The system must:
- update the state of the places in real time (busy/free).
- generate alerts when a place becomes available in a previously full park.
- allow the driver to report sensors with incorrect data.
- delete location and registration data of the driver after the end of the session.
- expose a REST API with endpoints for consultation and management of parks, places and sensors.
- present a dashboard with real-time occupation and historical statistics.
- monitor the state of the sensors and generate alerts when a sensor fails.
- support a ticket system — creation, updating and querying.
- make the customer's file available to the customer support for support in the resolution of tickets.
- support authentication with different roles (driver, manager, customer support).
- record access to sensitive data (registrations, customer records) for audit.
- and should allow the manager to add and remove parks and places.

---

### NON-FUNCTIONAL REQUIREMENTS:
- Performance: the state of the places must be updated in less than 2 seconds after a sensor reading.
- Availability: the system must have minimum availability of 99% in opening hours.
- Scalability: the architecture must support new parks and sensors without structural changes.
- Security: All API endpoints must require authentication and data must be encrypted in transit (HTTPS).
- Privacy: the system must comply with the GDPR — personal data cannot be retained beyond what is necessary.
- Maintenability: the code must follow good practices, with testing and documentation from the API via Swagger.
- Portability: the system must run in full in Docker containers.
- Usability: the dashboard must be responsive and functional on desktop and mobile.

---

### System Architecture
The Smart Parking platform follows a multi-layer distributed architecture.

Main components:
1. Sensor Data Sources
Simulated sensors generate parking occupancy events.

2. Messaging Middleware
A message broker transfers data streams between sensors and backend services.

3. Backend Services
A Spring Boot application processes events and exposes a REST API.

4. Persistence Layer
A relational database stores historical parking data.

5. Web Application
A frontend dashboard allows users to monitor and manage the system.

#### Architecture Diagram
Sensor Agents
     │
     ▼
Message Broker
(RabbitMQ)
     │
     ▼
Spring Boot Backend
     │
     ▼
PostgreSQL Database
     │
     ▼
REST API
     │
     ▼
Next.js Web Frontend

---

### Technology Stack
| **Layer**            | **Technology**                  |
| ----------------- | ---------------------------- |
| Data Sources      | Python Sensor Agents         |
| Messaging         | RabbitMQ                     |
| Backend           | Spring Boot                  |
| Persistence       | PostgreSQL + Spring Data JPA |
| API               | REST (Spring MVC)            |
| Frontend          | Next.js (React)              |
| Containerization  | Docker                       |
| API Documentation | Swagger / OpenAPI            |


---

### 👥 Project Team

| Name | Role | Responsibilities |
|------|------|------------------|
| João Ferreira | Team Manager | Coordination, deadlines, task distribution |
| Kelvin Loforte | Product Owner | Backlog management, user stories, feature validation |
| Daniel Couto | Architect | Architecture design, technical decisions, documentation |
| Guilherme Carreira  | DevOps Master | Containers, deployment, CI/CD, infrastructure |
| All Members | Developers | Implementation, testing, integration |

---

### Project Bookmarks

#### Repository
- GitHub Repository: https://github.com/detiuaveiro/ies2526-group-project-ies2526_g201
---

#### Project Management
- GitHub Projects Board (Backlog & Scrum)
  

---

#### Documentation
- Project Specification Report (PDF):  
   `/reports/`

- Editable Report Version (Cloud)

- Meeting Minutes:  
   `/minutes/`

- Presentations:  
   `/presentations/`

---

#### API Documentation
- Swagger / OpenAPI Documentation
- Postman Collection

## API Endpoints

### Auth
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| POST | `/auth/register` | Public | Register a new customer |
| POST | `/auth/login` | Public | Login, returns JWT |
| GET | `/auth/me` | Authenticated | Current user info |

### Parks
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/parks` | Public | List all parks (paginated) |
| GET | `/parks/{id}` | Public | Get park by ID |
| POST | `/parks` | ADMIN | Create park |
| PUT | `/parks/{id}` | ADMIN | Update park |
| DELETE | `/parks/{id}` | ADMIN | Delete park |

### Parking Spaces
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/parks/{id}/spaces` | Public | List spaces in park |
| GET | `/parks/{id}/spaces/available` | Public | List available spaces |
| GET | `/spaces/{id}` | Public | Get space by ID |
| POST | `/spaces` | ADMIN | Create space |
| PATCH | `/spaces/{id}/status` | ADMIN/AGENT | Update space status |

### Sensors
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| POST | `/sensors` | ADMIN | Register sensor |
| GET | `/spaces/{id}/sensors` | ADMIN/AGENT | List sensors for space |
| GET | `/sensors/{id}` | ADMIN/AGENT | Get sensor |
| POST | `/sensors/{id}/heartbeat` | Public | Sensor heartbeat/status update |

### Occupancy Events
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| POST | `/occupancy` | Public | Record occupancy event (from sensor) |
| GET | `/spaces/{id}/occupancy` | Authenticated | Occupancy history |

### Reservations
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| POST | `/reservations` | Authenticated | Create reservation |
| GET | `/reservations` | Authenticated | My reservations |
| GET | `/reservations/{id}` | Authenticated | Get reservation |
| POST | `/reservations/{id}/cancel` | Authenticated | Cancel reservation |

### Tickets
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| POST | `/tickets` | Authenticated | Open a ticket |
| GET | `/tickets/my` | Authenticated | My tickets |
| GET | `/tickets` | ADMIN/AGENT | All tickets (filterable by status) |
| GET | `/tickets/{id}` | Authenticated | Get ticket |
| PATCH | `/tickets/{id}/status` | ADMIN/AGENT | Update ticket status |
| POST | `/tickets/{id}/messages` | Authenticated | Add message |
| GET | `/tickets/{id}/messages` | Authenticated | Get messages |
| POST | `/tickets/{id}/assign` | ADMIN/AGENT | Assign to agent |
| POST | `/tickets/{id}/references` | Authenticated | Add reference |
| GET | `/tickets/{id}/references` | Authenticated | Get references |

### Notifications
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/notifications` | Authenticated | My notifications |
| GET | `/notifications/unread-count` | Authenticated | Unread count |
| POST | `/notifications/mark-all-read` | Authenticated | Mark all as read |
| POST | `/notifications/{id}/read` | Authenticated | Mark one as read |


---

#### Deployment
- Deployment Environment URL:  

- Docker Configuration:  
   `/docker/`

---

### Running the Project
#### Requirements:
- Docker
- Docke Compose
- Java 17
- Node.js

---

### Iteration Tracking

| Iteration | Tag | Focus |
|-----------|------|-------|
| I1 | 0.1.* | Project setup & backlog definition |
| I2 | 0.2.* | Architecture & UX prototypes |
| I3 | 0.3.* | REST API implementation |
| I4 | 0.4.* | Frontend integration (MVP) |
| I5 | 1.0.* | Final deployment & stabilization |

---

### Project Goals

- Apply Software Engineering best practices  
- Implement an enterprise multi-layer architecture  
- Use Agile backlog management (Scrum)  
- Apply feature-branching workflow (Git Flow)  
- Deploy using container-based infrastructure  
- Deliver a functional Minimal Viable Product (MVP)  

---

# Contributing to Project

## Branching Strategy
- `master`: Production-ready, protected branch
- `dev`: Main development branch, protected
- `feature/<feature-name>`: Create feature branches from `dev`

## Rules
- No direct commits to `master` or `dev`
- All changes go through Pull Requests
- PRs require at least 1 code review

## Workflow

### 1. Start from the dev branch
git checkout dev
git pull origin dev

### 2. Create a new feature branch
git checkout -b feature/my-new-feature

### 3. Work on your feature

Make your changes, then stage and commit:
git add .
git commit -m "Add: short description of the feature"

### 4. Push your branch to the remote repository
git push origin feature/my-new-feature

### Creating a Pull Request (PR)
Go to your repository on GitHub (or your Git platform).
You should see a prompt to "Compare & pull request" for your recently pushed branch. Click it.
If not, go to the Pull Requests tab and click New Pull Request.
Set:
Base branch: dev
Compare branch: feature/my-new-feature
Add:
A clear title
A detailed description of what was done, why, and any relevant context
Assign:
At least one reviewer
Click Create Pull Request

1. Checkout `dev` branch
2. Create a new feature branch:
   ```bash
   git checkout dev
   git checkout -b feature/my-new-feature
3. git push --set-upstream origin feature/my-new-feature
---

## Status

> Project in development – Iteration [Current Iteration]
Current phase: Iteration 1 – Project setup and backlog definition

---

## Notes

This project was developed as part of the Software Engineering course (IES), applying modern development practices, DevOps principles, and cloud-ready architecture.

---


