import pika
import json
import random
import time
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from datetime import datetime, timezone

# ─── Configuração ───────────────────────────────────────────────
RABBITMQ_HOST = os.getenv("RABBITMQ_HOST", "localhost")
RABBITMQ_PORT = int(os.getenv("RABBITMQ_PORT", 5672))
RABBITMQ_USER = os.getenv("RABBITMQ_USER", "guest")
RABBITMQ_PASS = os.getenv("RABBITMQ_PASS", "guest")
QUEUE_NAME = os.getenv("RABBITMQ_QUEUE", "occupancy_events")
API_URL = os.getenv("SMARTPARKING_API", "http://localhost:8080")

# IDs de sensores e spaces que existem na base de dados
# Ajusta estes valores conforme os dados reais
# will be populated after creating parks
SENSORS = []

# Predefined parks to create (the script will attempt to create these via the backend)
PARKS = [
    {"name": "Central Parking", "address": "Center St", "latitude": 0.0, "longitude": 0.0, "capacity": 50},
    {"name": "University Parking", "address": "Campus Ave", "latitude": 0.0, "longitude": 0.0, "capacity": 40},
    {"name": "Edge Parking", "address": "Edge Rd", "latitude": 0.0, "longitude": 0.0, "capacity": 20},
]

STATUSES = [True, False]  # occupied state as boolean
INTERVAL_SECONDS = 5  # publica a cada 5 segundos
STATUS_PORT = int(os.getenv("SENSOR_STATUS_PORT", 8081))
STATUS_ENABLED = os.getenv("SENSOR_STATUS_ENABLED", "true").lower() not in {"false", "0", "no"}

LAST_EVENT = None

# ─── Ligação ao RabbitMQ ─────────────────────────────────────────
def connect():
    credentials = pika.PlainCredentials(RABBITMQ_USER, RABBITMQ_PASS)
    connection = pika.BlockingConnection(
        pika.ConnectionParameters(
            host=RABBITMQ_HOST,
            port=RABBITMQ_PORT,
            credentials=credentials
        )
    )
    channel = connection.channel()
    channel.queue_declare(queue=QUEUE_NAME, durable=True)
    return connection, channel

# ─── Gerar evento de ocupação ────────────────────────────────────
def generate_event(sensor):
    return {
        "spotId": sensor["spot_id"],
        "sensorId": sensor.get("sensor_id"),
        "parkId": sensor.get("park_id"),
        "occupied": random.choice(STATUSES),
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

# ─── Publicar evento na queue ────────────────────────────────────
def publish_event(channel, event):
    global LAST_EVENT
    channel.basic_publish(
        exchange="",
        routing_key=QUEUE_NAME,
        body=json.dumps(event),
        properties=pika.BasicProperties(delivery_mode=2)  # mensagem persistente
    )
    LAST_EVENT = event
    print(f"[{event['timestamp']}] Published → Spot {event['spotId']} | Occupied: {event['occupied']}")


class StatusHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path not in {"/", "/health", "/status", "/info"}:
            self.send_response(404)
            self.end_headers()
            self.wfile.write(b"Not found")
            return

        payload = {
            "running": True,
            "queue": QUEUE_NAME,
            "rabbitmq": {
                "host": RABBITMQ_HOST,
                "port": RABBITMQ_PORT
            },
            "intervalSeconds": INTERVAL_SECONDS,
            "sensors": SENSORS,
            "lastEvent": LAST_EVENT,
        }

        body = json.dumps(payload).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format, *args):
        return


def start_status_server():
    if not STATUS_ENABLED:
        print("Sensor status endpoint disabled.")
        return

    server = ThreadingHTTPServer(("0.0.0.0", STATUS_PORT), StatusHandler)
    thread = Thread(target=server.serve_forever, daemon=True)
    thread.start()
    print(f"Sensor status endpoint available at http://localhost:{STATUS_PORT}/status")

# ─── Loop principal ──────────────────────────────────────────────
def main():
    print("Starting Smart Parking Data Generator...")
    start_status_server()
    connection, channel = connect()

    # attempt to create parks via backend and populate SENSORS map
    try:
        import urllib.request
        import urllib.error
        import json as _json

        # Fetch existing parks first to avoid creating duplicates on restart
        existing_parks_by_name = {}
        try:
            req = urllib.request.Request(f"{API_URL}/parks")
            with urllib.request.urlopen(req, timeout=5) as resp:
                parks_list = _json.loads(resp.read().decode("utf-8"))
                for pk in parks_list:
                    name = pk.get("name") or ""
                    existing_parks_by_name[name] = pk
            print(f"Found {len(existing_parks_by_name)} existing parks: {list(existing_parks_by_name.keys())}")
        except Exception as e:
            print(f"Could not fetch existing parks (will create if needed): {e}")

        created_parks = []
        for p in PARKS:
            park_name = p.get("name", "")
            if park_name in existing_parks_by_name:
                print(f"Reusing existing park: {existing_parks_by_name[park_name]}")
                created_parks.append(existing_parks_by_name[park_name])
                continue
            # try several times in case backend isn't ready yet
            created = False
            for attempt in range(1, 11):
                try:
                    data = _json.dumps(p).encode("utf-8")
                    req = urllib.request.Request(f"{API_URL}/parks", data=data, headers={"Content-Type":"application/json"}, method="POST")
                    with urllib.request.urlopen(req, timeout=5) as resp:
                        body = resp.read().decode("utf-8")
                        park_obj = _json.loads(body)
                        created_parks.append(park_obj)
                        created = True
                        print(f"Created park via API: {park_obj}")
                        break
                except Exception as e:
                    print(f"Attempt {attempt}: failed to create park via API: {e}")
                    time.sleep(1)
            if not created:
                print("Giving up creating park after retries:", p.get("name"))

        # generate sensors for created parks (10 per park by default)
        # skip the park named "Edge Parking" (park 3) so its spots come from the Pi hardware
        next_spot = 1
        for pk in created_parks:
            park_name = pk.get("name") or pk.get("Name") or ""
            if park_name == "Edge Parking":
                # do not auto-generate sensors for this park
                continue
            park_id = pk.get("id") or pk.get("Id") or None
            for i in range(10):
                SENSORS.append({"sensor_id": next_spot, "spot_id": next_spot, "park_id": park_id})
                next_spot += 1
        if not created_parks:
            # fallback to simple preconfigured sensors (only for parks 1 and 2)
            SENSORS.extend([
                {"sensor_id": 1, "spot_id": 1, "park_id": 1},
                {"sensor_id": 2, "spot_id": 2, "park_id": 1},
                {"sensor_id": 3, "spot_id": 3, "park_id": 2},
                {"sensor_id": 4, "spot_id": 4, "park_id": 2},
            ])
    except Exception:
        # ignore and continue with existing SENSORS
        pass

    try:
        while True:
            for sensor in SENSORS:
                event = generate_event(sensor)
                publish_event(channel, event)
            time.sleep(INTERVAL_SECONDS)

    except KeyboardInterrupt:
        print("\nStopped.")
    finally:
        connection.close()

if __name__ == "__main__":
    main()