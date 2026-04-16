/**
 * Sistema de Climatización Automático
 * Aplicación Principal - Punto de entrada
 */

import { connectMQTT, disconnectMQTT } from './mqtt.js';
import { initTempChart, initSensorChart } from './charts.js';
import { 
    setCharts, 
    toggleAutoMode, 
    setTargetTemp, 
    toggleHeating, 
    toggleCooling,
    initializeUI
} from './ui.js';
import { addLog } from './logger.js';

/**
 * Inicializar la aplicación
 */
function init() {
    console.log('🚀 Inicializando Sistema de Climatización...');
    
    // Inicializar gráficos
    const tempChart = initTempChart();
    const sensorChart = initSensorChart();
    setCharts(tempChart, sensorChart);
    
    // Inicializar UI
    initializeUI();
    
    // Log inicial
    addLog('system', '✅ Sistema de climatización inicializado');
    addLog('system', 'Esperando conexión al broker MQTT...');
    
    console.log('✅ Sistema inicializado correctamente');
}

// Exponer funciones al ámbito global para los onclick del HTML
window.connectMQTT = connectMQTT;
window.disconnectMQTT = disconnectMQTT;
window.toggleAutoMode = toggleAutoMode;
window.setTargetTemp = setTargetTemp;
window.toggleHeating = toggleHeating;
window.toggleCooling = toggleCooling;

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}