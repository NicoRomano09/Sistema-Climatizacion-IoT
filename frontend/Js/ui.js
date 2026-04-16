import { CONFIG, STATE } from './config.js';
import { updateTempChartData, updateSensorChartData, updateTemperatureStats } from './charts.js';
import { addLog } from './logger.js';
import { sendCommand } from './mqtt.js';

let tempChart = null;
let sensorChart = null;

/**
 * Establecer referencias a los gráficos
 */
export function setCharts(temp, sensor) {
    tempChart = temp;
    sensorChart = sensor;
}

/**
 * Actualizar temperatura en la interfaz
 */
export function updateTemperature(temp) {
    STATE.currentTemp = parseFloat(temp);
    document.getElementById('tempValue').textContent = STATE.currentTemp.toFixed(1) + '°';
    
    // Actualizar indicador de confort
    updateComfortIndicator();
    
    // Actualizar gráficos
    if (tempChart) updateTempChartData(STATE.currentTemp, tempChart);
    if (sensorChart) updateSensorChartData(STATE.currentTemp, sensorChart);
    
    // Actualizar estadísticas
    updateTemperatureStats();
}

/**
 * Actualizar indicador de confort
 */
function updateComfortIndicator() {
    const comfortIndicator = document.getElementById('comfortIndicator');
    const comfortTitle = document.getElementById('comfortTitle');
    const comfortSubtitle = document.getElementById('comfortSubtitle');
    const tempDisplay = document.querySelector('.temp-display');
    
    if (STATE.currentTemp >= CONFIG.temperature.comfortMin && 
        STATE.currentTemp <= CONFIG.temperature.comfortMax) {
        comfortIndicator.classList.remove('inactive');
        comfortIndicator.classList.add('active');
        tempDisplay.classList.add('comfort-active');
        comfortTitle.textContent = '✓ Temperatura Ideal';
        comfortSubtitle.textContent = '💡 Ahorrando energía';
    } else {
        comfortIndicator.classList.remove('active');
        comfortIndicator.classList.add('inactive');
        tempDisplay.classList.remove('comfort-active');
        comfortTitle.textContent = 'Fuera del rango';
        comfortSubtitle.textContent = '';
    }
}

/**
 * Actualizar estado de la calefacción
 */
export function updateHeatingStatus(active) {
    console.log('Actualizando estado calefacción:', active);
    STATE.heatingActive = active;
    
    const card = document.getElementById('heatingCard');
    const badge = document.getElementById('heatingBadge');
    const state = document.getElementById('heatingState');
    const btn = document.getElementById('heatingBtn');

    if (active) {
        card.classList.add('active');
        badge.classList.remove('inactive');
        badge.classList.add('active');
        badge.textContent = 'ENCENDIDO';
        state.textContent = 'Calentando el ambiente';
        btn.textContent = '🔥 Apagar Calefacción';
        addLog('heating', '🔥 Calefacción activada');
    } else {
        card.classList.remove('active');
        badge.classList.remove('active');
        badge.classList.add('inactive');
        badge.textContent = 'APAGADO';
        state.textContent = 'Inactiva';
        btn.textContent = '🔥 Encender Calefacción';
        addLog('heating', '🔥 Calefacción desactivada');
    }
}

/**
 * Actualizar estado del aire acondicionado
 */
export function updateCoolingStatus(active) {
    console.log('Actualizando estado A/C:', active);
    STATE.coolingActive = active;
    
    const card = document.getElementById('coolingCard');
    const badge = document.getElementById('coolingBadge');
    const state = document.getElementById('coolingState');
    const btn = document.getElementById('coolingBtn');

    if (active) {
        card.classList.add('active');
        badge.classList.remove('inactive');
        badge.classList.add('active');
        badge.textContent = 'ENCENDIDO';
        state.textContent = 'Enfriando el ambiente';
        btn.textContent = '❄️ Apagar A/C';
        addLog('cooling', '❄️ Aire acondicionado activado');
    } else {
        card.classList.remove('active');
        badge.classList.remove('active');
        badge.classList.add('inactive');
        badge.textContent = 'APAGADO';
        state.textContent = 'Inactivo';
        btn.textContent = '❄️ Encender A/C';
        addLog('cooling', '❄️ Aire acondicionado desactivado');
    }
}

/**
 * Alternar modo automático/manual
 */
export function toggleAutoMode() {
    STATE.autoMode = !STATE.autoMode;
    const btn = document.getElementById('autoModeBtn');
    const text = document.getElementById('autoModeText');
    const tempInput = document.getElementById('targetTempInput');
    const applyBtn = document.querySelector('.temp-controls button');

    if (STATE.autoMode) {
        btn.className = 'btn-auto-mode auto';
        text.textContent = 'AUTO';
        tempInput.disabled = true;
        applyBtn.disabled = true;
        tempInput.style.opacity = '0.5';
        applyBtn.style.opacity = '0.5';
        applyBtn.style.cursor = 'not-allowed';
        addLog('system', '🤖 Modo automático activado');
    } else {
        btn.className = 'btn-auto-mode manual';
        text.textContent = 'MANUAL';
        tempInput.disabled = false;
        applyBtn.disabled = false;
        tempInput.style.opacity = '1';
        applyBtn.style.opacity = '1';
        applyBtn.style.cursor = 'pointer';
        addLog('system', '👤 Modo manual activado');
    }

    if (STATE.client && STATE.client.isConnected()) {
        const message = new Paho.MQTT.Message(JSON.stringify({
            automatica: STATE.autoMode
        }));
        message.destinationName = CONFIG.mqtt.controlTopic;
        STATE.client.send(message);
    }
}

/**
 * Establecer temperatura objetivo
 */
export function setTargetTemp() {
    STATE.targetTemp = parseFloat(document.getElementById('targetTempInput').value);
    document.getElementById('targetTemp').textContent = STATE.targetTemp;
    
    if (STATE.client && STATE.client.isConnected()) {
        const message = new Paho.MQTT.Message(JSON.stringify({
            temperatura_objetivo: STATE.targetTemp
        }));
        message.destinationName = CONFIG.mqtt.controlTopic;
        STATE.client.send(message);
        addLog('system', `Nueva temperatura objetivo: ${STATE.targetTemp}°C`);
    }
}

/**
 * Alternar calefacción
 */
export function toggleHeating() {
    if (!STATE.client || !STATE.client.isConnected()) {
        alert('⚠️ No hay conexión MQTT');
        return;
    }

    if (STATE.autoMode) toggleAutoMode();
    
    const action = STATE.heatingActive ? 'off' : 'on';
    
    // Si intenta encender la calefacción, apagar el A/C primero
    if (action === 'on' && STATE.coolingActive) {
        sendCommand('cooling', 'off', 'manual');
        updateCoolingStatus(false);
    }
    
    STATE.manualOverride = true;
    sendCommand('heating', action, 'manual');
    updateHeatingStatus(action === 'on');
}

/**
 * Alternar aire acondicionado
 */
export function toggleCooling() {
    if (!STATE.client || !STATE.client.isConnected()) {
        alert('⚠️ No hay conexión MQTT');
        return;
    }

    if (STATE.autoMode) toggleAutoMode();
    
    const action = STATE.coolingActive ? 'off' : 'on';
    
    // Si intenta encender el A/C, apagar la calefacción primero
    if (action === 'on' && STATE.heatingActive) {
        sendCommand('heating', 'off', 'manual');
        updateHeatingStatus(false);
    }
    
    STATE.manualOverride = true;
    sendCommand('cooling', action, 'manual');
    updateCoolingStatus(action === 'on');
}

/**
 * Inicializar controles de UI
 */
export function initializeUI() {
    document.getElementById('targetTemp').textContent = STATE.targetTemp;
    document.getElementById('targetTempInput').value = STATE.targetTemp;
    
    // Inicializar controles deshabilitados en modo AUTO
    document.getElementById('targetTempInput').disabled = true;
    document.querySelector('.temp-controls button').disabled = true;
    document.getElementById('targetTempInput').style.opacity = '0.5';
    document.querySelector('.temp-controls button').style.opacity = '0.5';
    document.querySelector('.temp-controls button').style.cursor = 'not-allowed';
}