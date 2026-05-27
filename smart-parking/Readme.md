# Smart Parking

## RabbitMQ Foundation

This project includes a RabbitMQ broker that acts as the event bridge between sensors and the Spring Boot WebSocket gateway.

### Queue contract

- Queue name: `occupancy_events`
- Exchange: default RabbitMQ exchange (`""`)
- Routing key used by sensors: `occupancy_events`


### Docker services

In [docker/docker-compose.yml](docker/docker-compose.yml):

- Added `rabbitmq` service using `rabbitmq:3-management`
- AMQP port: `5672`
- Management UI: `http://localhost:15672` (user/pass `guest`/`guest`)
- Backend depends on RabbitMQ and receives Rabbit config through environment variables

### Spring Boot consumer flow

In [backend/Spring-boot](backend/Spring-boot):

- Added `spring-boot-starter-amqp`
- Declared durable queue `occupancy_events`
- Added consumer to read sensor messages and update parking state
- Every processed update is broadcast to WebSocket topic `/topic/parking`

### Expected message format

The consumer is tolerant and accepts these fields:

- Spot id: `spotId` or `spot_id` or `id` or `spot`
- Occupancy: `occupied` or `isOccupied` or `is_occupied` or `status` or `state`

Examples:

```json
{"spotId": 12, "occupied": true}
```

```json
{"id": "12", "state": "free"}
```

### Run

From `smart-parking/docker`:

```bash
docker compose up --build
```

If sensors are not available, the backend still runs a local simulation by default. To disable it:

- Set env var `SMARTPARKING_SIMULATION_ENABLED=false` in backend service.

Manager account

manager@mail
manager
