import { CONFIG, STATE } from './config.js';
import { updateTemperature, updateHeatingStatus, updateCoolingStatus } from './ui.js';
import { addLog } from './logger.js';

/**
 * Conectar al broker MQTT
 */
export function connectMQTT() {
    const broker = document.getElementById('brokerUrl').value;
    const port = parseInt(document.getElementById('brokerPort').value);
    const topic = document.getElementById('topicSub').value;

    STATE.client = new Paho.MQTT.Client(
        broker, 
        port, 
        "/mqtt", 
        "climatizacion_nodo1_" + Date.now()
    );

    STATE.client.onConnectionLost = onConnectionLost;
    STATE.client.onMessageArrived = onMessageArrived;

    STATE.client.connect({
        onSuccess: () => {
            updateConnectionStatus(true);
            STATE.client.subscribe(topic);
            addLog('system', `Conectado exitosamente a ${broker}`);
            addLog('system', `Suscrito al topic: ${topic}`);
        },
        onFailure: (err) => {
            updateConnectionStatus(false);
            addLog('error', `Error de conexión: ${err.errorMessage}`);
        }
    });
}

/**
 * Desconectar del broker MQTT
 */
export function disconnectMQTT() {
    if (STATE.client && STATE.client.isConnected()) {
        STATE.client.disconnect();
        updateConnectionStatus(false);
        addLog('system', 'Desconectado del broker MQTT');
    }
}

/**
 * Callback cuando se pierde la conexión
 */
function onConnectionLost(response) {
    updateConnectionStatus(false);
    addLog('error', `Conexión perdida: ${response.errorMessage}`);
}

/**
 * Callback cuando llega un mensaje
 */
function onMessageArrived(message) {
    console.log("📩 Mensaje recibido:", message.destinationName, message.payloadString);
    
    try {
        const payload = JSON.parse(message.payloadString);

        // Actualiza temperatura siempre
        if ('valores' in payload && payload.valores.temp !== undefined) {
            updateTemperature(payload.valores.temp);
        }

        // Control calefacción
        if ('calefaccion' in payload) {
            const esActivo = payload.calefaccion === 'on';
            
            if (!STATE.manualOverride) {
                if (STATE.heatingActive !== esActivo) {
                    updateHeatingStatus(esActivo);
                    
                    if (!esActivo && STATE.heatingActive) {
                        sendCommand('heating', 'off');
                    }
                }
            } else if (payload.calefaccion.toLowerCase() === (STATE.heatingActive ? 'on' : 'off')) {
                STATE.manualOverride = false;
            }
        }

        // Control A/C
        if ('aire_acondicionado' in payload) {
            const esActivo = payload.aire_acondicionado === 'on';
            
            if (!STATE.manualOverride) {
                if (STATE.coolingActive !== esActivo) {
                    updateCoolingStatus(esActivo);
                }
            } else if (payload.aire_acondicionado.toLowerCase() === (STATE.coolingActive ? 'on' : 'off')) {
                STATE.manualOverride = false;
            }
        }

        document.getElementById('esp32Status').textContent = 'Conectado ✔';

    } catch (e) {
        console.error('Error parseando JSON:', e);
        addLog('error', `Error parseando JSON: ${message.payloadString}`);
    }
}

/**
 * Enviar comando MQTT
 */
export function sendCommand(device, action, modo = null) {
    if (!STATE.client || !STATE.client.isConnected()) {
        alert('⚠️ No hay conexión MQTT. Por favor conecta primero al broker.');
        return;
    }

    let payload = {};
    
    if (device === 'heating') {
        payload.calefaccion = action;
    } else if (device === 'cooling') {
        payload.aire_acondicionado = action;
    } else if (device === 'both') {
        payload.calefaccion = 'off';
        payload.aire_acondicionado = 'off';
    }

    try {
        const message = new Paho.MQTT.Message(JSON.stringify(payload));
        message.destinationName = CONFIG.mqtt.controlTopic;
        STATE.client.send(message);
        
        addLog('system', `📤 Enviado: ${JSON.stringify(payload)}`);
        
        // Efecto visual
        const cardId = device === 'heating' ? 'heatingCard' : 'coolingCard';
        const card = document.getElementById(cardId);
        if (card) {
            card.style.opacity = '0.7';
            setTimeout(() => {
                card.style.opacity = '1';
            }, 200);
        }
        
    } catch (error) {
        addLog('error', `❌ Error enviando comando: ${error.message}`);
        console.error('Error:', error);
    }
}

/**
 * Actualizar estado de conexión en la UI
 */
function updateConnectionStatus(connected) {
    const dot = document.getElementById('statusDot');
    const text = document.getElementById('statusText');
    
    if (connected) {
        dot.classList.remove('disconnected');
        text.textContent = 'Conectado al Broker MQTT';
    } else {
        dot.classList.add('disconnected');
        text.textContent = 'Desconectado del Broker MQTT';
        document.getElementById('esp32Status').textContent = 'Sin conexión';
    }
}