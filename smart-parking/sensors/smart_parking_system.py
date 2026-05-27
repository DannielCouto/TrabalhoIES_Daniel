import RPi.GPIO as GPIO
import time
import json
import pika
import os
from datetime import datetime, timezone
from RPLCD.i2c import CharLCD

# ========== CONFIGURAÇÃO ==========
RABBITMQ_HOST = "172.20.10.12" #IP do servider RabbtittMQ, deve ser alteraddo
RABBITMQ_PORT = 5672
RABBITMQ_USER = "guest"
RABBITMQ_PASS = "guest"
RABBITMQ_QUEUE = "occupancy_events"

# Hardcoded park association for events published by this device
PARK_ID = os.getenv("SMARTPARKING_PARK_ID", "3")

# Pinos dos sensores
SENSOR1_TRIG = 17
SENSOR1_ECHO = 27
SENSOR2_TRIG = 22
SENSOR2_ECHO = 23
SENSOR3_TRIG = 24  # Entrada
SENSOR3_ECHO = 25

# Pino do servo
SERVO_PIN = 18

# LCD
LCD_ADDRESS = 0x27

# Limiares de distância (cm)
PARKING_THRESHOLD = 15  # < 15cm = ocupado
ENTRANCE_THRESHOLD = 30  # < 30cm = carro na entrada

# ========== SETUP GPIO ==========
GPIO.setmode(GPIO.BCM)
GPIO.setwarnings(False)

# Sensores
GPIO.setup(SENSOR1_TRIG, GPIO.OUT)
GPIO.setup(SENSOR1_ECHO, GPIO.IN)
GPIO.setup(SENSOR2_TRIG, GPIO.OUT)
GPIO.setup(SENSOR2_ECHO, GPIO.IN)
GPIO.setup(SENSOR3_TRIG, GPIO.OUT)
GPIO.setup(SENSOR3_ECHO, GPIO.IN)

# Servo
GPIO.setup(SERVO_PIN, GPIO.OUT)
servo_pwm = GPIO.PWM(SERVO_PIN, 50)
servo_pwm.start(0)

# LCD
lcd = CharLCD('PCF8574', LCD_ADDRESS)

# Variáveis globais de conexão
connection = None
channel = None

# ========== RABBITMQ ==========
def connect_rabbitmq():
    global connection, channel
    try:
        credentials = pika.PlainCredentials(RABBITMQ_USER, RABBITMQ_PASS)
        connection = pika.BlockingConnection(
            pika.ConnectionParameters(host=RABBITMQ_HOST, port=RABBITMQ_PORT, credentials=credentials)
        )
        channel = connection.channel()
        channel.queue_declare(queue=RABBITMQ_QUEUE, durable=True)
        print(f"✅ Conectado ao RabbitMQ em {RABBITMQ_HOST}:{RABBITMQ_PORT}")
        return connection, channel
    except Exception as e:
        print(f"❌ Erro ao conectar RabbitMQ: {e}")
        return None, None

def publish_event(spot_id, sensor_id, occupied):
    global connection, channel

    # Reconecta se necessário
    if channel is None or connection is None or connection.is_closed:
        print("🔄 Reconectando ao RabbitMQ...")
        try:
            connection, channel = connect_rabbitmq()
            if channel is None:
                return
        except:
            return

    # Build event payload consistent with pythongenerator.py
    event = {
        "spotId": spot_id,
        "sensorId": sensor_id,
        "parkId": int(PARK_ID) if isinstance(PARK_ID, str) and PARK_ID.isdigit() else PARK_ID,
        "occupied": occupied,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

    try:
        channel.basic_publish(
            exchange='',
            routing_key=RABBITMQ_QUEUE,
            body=json.dumps(event),
            properties=pika.BasicProperties(delivery_mode=2)
        )
        status = "OCUPADO" if occupied else "LIVRE"
        print(f"📡 Publicado: Lugar {spot_id} -> {status} | parkId={event['parkId']}")
    except Exception as e:
        print(f"❌ Erro ao publicar: {e}")
        connection, channel = None, None

def register_pi_sensors():
    """Publish one initial event per Pi-controlled sensor so backend creates/saves spaces and sensors."""
    # define which spots/sensors are provided by this Pi
    pi_sensors = [
        (1, 1),  # spot 1 -> sensor external id 1
        (2, 2),  # spot 2 -> sensor external id 2
    ]

    for spot_id, sensor_id in pi_sensors:
        # try to measure current occupancy state for accurate registration
        try:
            if spot_id == 1:
                dist = measure_distance(SENSOR1_TRIG, SENSOR1_ECHO)
            elif spot_id == 2:
                dist = measure_distance(SENSOR2_TRIG, SENSOR2_ECHO)
            else:
                dist = -1

            occupied = False
            if dist != -1:
                occupied = dist < PARKING_THRESHOLD
        except Exception:
            occupied = False

        publish_event(spot_id, sensor_id, occupied)

# ========== SENSORES ==========
def measure_distance(trig, echo):
    GPIO.output(trig, False)
    time.sleep(0.01)
    GPIO.output(trig, True)
    time.sleep(0.00001)
    GPIO.output(trig, False)
    
    timeout_start = time.time()
    while GPIO.input(echo) == 0:
        if time.time() - timeout_start > 0.1:
            return -1
        pulse_start = time.time()
    
    timeout_start = time.time()
    while GPIO.input(echo) == 1:
        if time.time() - timeout_start > 0.1:
            return -1
        pulse_end = time.time()
    
    pulse_duration = pulse_end - pulse_start
    distance = pulse_duration * 17150
    return round(distance, 2)

# ========== SERVO ==========
def set_servo_angle(angle):
    duty = angle / 18 + 2
    GPIO.output(SERVO_PIN, True)
    servo_pwm.ChangeDutyCycle(duty)
    time.sleep(0.5)
    GPIO.output(SERVO_PIN, False)
    servo_pwm.ChangeDutyCycle(0)

def open_gate():
    print("🚪 Abrindo portão...")
    set_servo_angle(60)
    lcd.clear()
    lcd.write_string("BEM-VINDO!")
    lcd.cursor_pos = (1, 0)
    lcd.write_string("Portao aberto")

def close_gate():
    print("🚪 Fechando portão...")
    set_servo_angle(120)

# ========== LCD ==========
def update_lcd(free_spots):
    lcd.clear()
    lcd.write_string(f"Vagas: {free_spots}/2")
    lcd.cursor_pos = (1, 0)
    if free_spots > 0:
        lcd.write_string("BEM-VINDO!")
    else:
        lcd.write_string("COMPLETO")

# ========== MAIN ==========
def main():
    global connection, channel
    
    print("=== SMART PARKING SYSTEM ===\n")
    
    # Conecta RabbitMQ
    connection, channel = connect_rabbitmq()
    # register Pi sensors/spaces once so backend persists them
    if channel is not None:
        try:
            register_pi_sensors()
        except Exception as e:
            print(f"❌ Erro ao registrar sensores iniciais: {e}")
    
    # Estado inicial
    spot1_occupied = False
    spot2_occupied = False
    gate_open = False
    gate_timer = 0
    last_entrance_detection = 0  # Debounce para entrada
    
    lcd.clear()
    lcd.write_string("Sistema Ativo")
    time.sleep(2)
    update_lcd(2)
    
    print("\n🚀 Sistema iniciado! Ctrl+C para parar.\n")
    
    try:
        while True:
            # Lê sensores
            dist1 = measure_distance(SENSOR1_TRIG, SENSOR1_ECHO)
            dist2 = measure_distance(SENSOR2_TRIG, SENSOR2_ECHO)
            dist3 = measure_distance(SENSOR3_TRIG, SENSOR3_ECHO)
            
            # Processa Lugar 1
            if dist1 != -1:
                new_state = dist1 < PARKING_THRESHOLD
                if new_state != spot1_occupied:
                    spot1_occupied = new_state
                    publish_event(1, 1, spot1_occupied)
            
            # Processa Lugar 2
            if dist2 != -1:
                new_state = dist2 < PARKING_THRESHOLD
                if new_state != spot2_occupied:
                    spot2_occupied = new_state
                    publish_event(2, 2, spot2_occupied)
            
            # Atualiza LCD
            free_spots = sum([not spot1_occupied, not spot2_occupied])
            update_lcd(free_spots)
            
            # Processa Entrada (Sensor 3) com debounce de 10 segundos
            current_time = time.time()
            if dist3 != -1 and dist3 < ENTRANCE_THRESHOLD:
                # Só abre se tiver vagas E passaram 10 seg desde última deteção
                if not gate_open and free_spots > 0 and (current_time - last_entrance_detection > 10):
                    open_gate()
                    gate_open = True
                    gate_timer = current_time
                    last_entrance_detection = current_time
            
            # Fecha portão após 5 segundos
            if gate_open and (current_time - gate_timer > 5):
                close_gate()
                gate_open = False
                update_lcd(free_spots)
            
            time.sleep(0.5)
    
    except KeyboardInterrupt:
        print("\n\n🛑 Sistema parado pelo utilizador")
    
    finally:
        lcd.clear()
        close_gate()
        servo_pwm.stop()
        GPIO.cleanup()
        if connection and not connection.is_closed:
            connection.close()
        print("✅ Limpeza concluída")

if __name__ == "__main__":
    main()
