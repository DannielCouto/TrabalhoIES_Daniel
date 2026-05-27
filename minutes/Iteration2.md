# Meeting Minutes — 2026-03-18
**Project:** Smart Parking System  
**Date:** Wednesday, March 16, 2026  
**Time:** 15:00 - 17:30 WET  
**Location:** Aveiro / Digital Session  

## Participants
- **Kelvin Loforte**
- **Daniel Couto**
- **João Ferreira**
- **Pedro Correia**
- **Guilherme Carreira**

## Agenda
1. Technology Stack 
2. Development Tools (Maven, Docker, Compose).
3. Consolidation of the General Product Concept.
4. UX preview - Prototype for the core user stories.
5. Review of upcoming deadlines.

## Decisions
### 1. Architecture
- Physical Layer: Sensors and cameras collect real-world data via a Raspberry Pi.
- Data Ingestion: Python processes the data and sends it through a message queue (Kafka/RabbitMQ).
- Backend: Spring Boot handles logic and stores data in: TimescaleDB (sensor history) and PostgreSQL (structured data).
- Frontend: Web dashboard (React/Next.js) and optional mobile app display data in real time.
- Users: Support agents, drivers, and managers interact with the system.

### 2. User Story points (Fibonacci estimate)
The team met to estimate the effort of priority user stories:
| **ID** | **Role** | **Description** |**SP**|
|:---|:---:|:---|:---|
| **US01** | Driver | As a driver, I want to see in real time which places are available in a park so as not to waste time searching. |**5**|
| **US02** | Driver | As a driver, I want to receive an alert when a place is available in a full park to be notified automatically. |**2**|
| **US03** | Driver | As a driver, I want my location data not to be stored after the session to protect my privacy. |**1**|
| **US04** | Driver | As a driver, I want my license plate not to be kept after leaving the park to protect my identity. |**1**|
| **US05** | Driver | As a driver, I want to report a sensor with incorrect data to help keep the system reliable. |**2**|
| **US06** | Manager/Admin | As a manager, I want to see a dashboard with the real-time occupation of all places to monitor the park. |**3**|
| **US07** | Manager/Admin | As a manager, I want to see hourly/day occupation statistics to understand usage patterns. |**3**|
| **US08** | Manager/Admin | As a manager, I want to see the state of all sensors in real time to detect failures quickly. |**5**|
| **US09** | Manager/Admin | As a manager, I want to receive alerts when a sensor stops sending data to intervene on the ground. |**2**|
| **US10** | Manager/Admin | As a manager, I want to add/remove places and parks from the system to reflect physical changes in space. |**2**|
| **US11** | Customer Support | As a customer support, I want to see tickets opened by drivers to respond to reported problems. |**2**|
| **US12** | Customer Support | As a customer support, I want to access the customer's file to consult their history and contact details when solving a ticket. |**1**|

### 3. Technology Stack
- **Frontend:** React, Next.js, Tailwind CSS, Lucide React, Recharts.
- **Backend:** Spring Boot , Spring Security.
- **Infrastructure:** Docker & Docker Compose for service orchestration.

### 4. UX preview 
- Figma & Frontend - 

## Tasks
| Task | Assigned to | Due date | Status |
| :--- | :--- | :--- | :--- |
| **Architecture** | All Members |  2026-03-18  | Done |
| **Story Points** | All Members |  2026-03-18  | Done |
| **Tech Stack** | All Members |  2026-03-18  | Done |
| **Tech Stack Consolidation** | All Members | 2026-03-18 | Done |
| **Frontend Component ** | Kelvin & Guilherme | 2026-03-20 | In Progress |
| **Database Schema (ER)** | Daniel & João | 2026-03-22 | To Do |
| **Docker Compose Base Setup** | Pedro & Guilherme | 2026-03-22 | To Do |
| **Project Specification Report** | Kelvin | 2026-03-22 | Done |
