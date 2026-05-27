# Backend

com.smartparking
├── config
│   ├── WebSocketConfig.java
│   └── RabbitMQConfig.java (depois)
│
├── controller
│   ├── AuthController.java
│   ├── ParkController.java
│   ├── SpotController.java
│   └── ParkingWebSocketController.java
│
├── service
│   ├── AuthService.java
│   ├── ParkService.java
│   └── SpotService.java
│
├── repository
│   ├── ParkRepository.java
│   └── SpotRepository.java
│
├── model
│   ├── User.java
│   ├── Park.java
│   └── Spot.java
│
└── SmartParkingApplication.java

bash: mvn spring-boot:run
Browser:
1. http://localhost:8080/spots
2. http://localhost:8080/parks