import { CONFIG } from './config.js';

/**
 * Agregar entrada al log
 * @param {string} type - Tipo de log: 'system', 'heating', 'cooling', 'error'
 * @param {string} message - Mensaje a mostrar
 */
export function addLog(type, message) {
    const container = document.getElementById('logContainer');
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.innerHTML = `
        <div class="log-time">${new Date().toLocaleString()}</div>
        <div>${message}</div>
    `;
    container.insertBefore(entry, container.firstChild);

    // Limitar el número de entradas
    if (container.children.length > CONFIG.logs.maxEntries) {
        container.removeChild(container.lastChild);
    }
}

/**
 * Limpiar todos los logs
 */
export function clearLogs() {
    const container = document.getElementById('logContainer');
    container.innerHTML = '';
    addLog('system', 'Registro de eventos limpiado');
}