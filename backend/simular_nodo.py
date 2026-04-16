import json
import paho.mqtt.client as mqtt

MQTT_BROKER = "broker.emqx.io"
MQTT_PORT = 1883
MQTT_TOPIC = "esp32/nodo2/luz"  # Simulamos nodo2 y sensor luz

payload = json.dumps({
    "nodo": "nodo2",
    "sensor": "luz",
    "valores": {"luminosidad": 350}
})

client = mqtt.Client()
client.connect(MQTT_BROKER, MQTT_PORT)
client.publish(MQTT_TOPIC, payload)
print("Mensaje simulado enviado:", payload)
client.disconnect()
