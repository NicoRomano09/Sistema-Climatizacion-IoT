# 🌡️ Sistema de Climatización Automático

Sistema profesional de monitoreo y control de climatización vía MQTT para ESP32.

## 📁 Estructura del Proyecto

```
proyecto-climatizacion-iot/
│
├── frontend
│   ├──index.html              # Página principal
│   ├── css/
│   └── styles.css          # Estilos CSS
│   ├── js/
│   ├── app.js             # Aplicación principal (punto de entrada)
│   ├── config.js          # Configuración y constantes
│   ├── mqtt.js            # Gestión de conexión MQTT
│   ├── charts.js          # Gráficos con Chart.js
│   ├── ui.js              # Interfaz de usuario
│   └── logger.js          # Sistema de logs
├──backend/
│   ├── config.py          # Configuraciones
│   ├── db_handler.py      # Manejador de la BD
│   ├── simular_nodo.py    # Mensaje Simulado
│   └── main.py            # Aplicación principal (punto de entrada)
└── README.md              # Esta documentación
```

## Simulación IoT

Este proyecto incluye una simulación realizada en Wokwi:
🔗 https://wokwi.com/projects/449995980519885825

## 🚀 Instalación y Uso

### Opción 1: Con Live Server (Recomendado)

1. Instala la extensión **Live Server** en VS Code
2. Click derecho en `index.html` → "Open with Live Server"
3. Se abrirá automáticamente en tu navegador

### Opción 2: Sin extensiones

1. Abre `index.html` directamente en tu navegador
2. O arrastra el archivo al navegador

## ⚙️ Configuración

### Conexión MQTT

Por defecto, el sistema usa:
- **Broker**: broker.emqx.io
- **Puerto**: 8083 (WebSocket)
- **Topic Suscripción**: esp32/nodo1/#
- **Topic Control**: esp32/clima/control

Puedes modificar estos valores en `js/config.js` o desde la interfaz web.

### Parámetros de Temperatura

```javascript
// En js/config.js
temperature: {
    defaultTarget: 22,    // Temperatura objetivo por defecto
    min: 16,             // Temperatura mínima permitida
    max: 30,             // Temperatura máxima permitida
    comfortMin: 20,      // Rango de confort mínimo
    comfortMax: 24       // Rango de confort máximo
}
```

## 📊 Características

### ✅ Funcionalidades Principales

- **Monitoreo en tiempo real** de temperatura
- **Control automático** de calefacción y A/C
- **Modo manual** para control directo
- **Gráficos interactivos** con historial
- **Indicador de zona de confort** (20-24°C)
- **Registro de eventos** detallado
- **Estadísticas** (min, max, promedio)

### 🔌 Protocolo MQTT

#### Mensajes Recibidos (desde ESP32)

```json
{
  "valores": {
    "temp": 22.5
  },
  "calefaccion": "on",
  "aire_acondicionado": "off"
}
```

#### Mensajes Enviados (hacia ESP32)

```json
// Control de dispositivos
{
  "calefaccion": "on",
  "aire_acondicionado": "off"
}

// Cambiar temperatura objetivo
{
  "temperatura_objetivo": 23.0
}

// Cambiar modo
{
  "automatica": true
}
```

## 🎨 Arquitectura Modular

### config.js
- Configuración centralizada
- Estados globales del sistema
- Datos de los gráficos

### mqtt.js
- Conexión/desconexión MQTT
- Manejo de mensajes entrantes
- Envío de comandos

### charts.js
- Inicialización de gráficos
- Actualización de datos
- Cálculo de estadísticas

### ui.js
- Actualización de interfaz
- Gestión de controles
- Indicadores visuales

### logger.js
- Sistema de logs
- Registro de eventos
- Gestión de historial

### app.js
- Punto de entrada
- Inicialización del sistema
- Integración de módulos

## 🛠️ Desarrollo

### Agregar Nuevas Funcionalidades

1. **Nueva configuración**: Agrega en `config.js`
2. **Nueva función de control**: Agrega en `mqtt.js`
3. **Nuevo elemento visual**: Agrega en `ui.js`
4. **Nuevo gráfico**: Agrega en `charts.js`

### Ejemplo: Agregar Sensor de Humedad

```javascript
// 1. En config.js
export const STATE = {
    // ... estados existentes
    currentHumidity: null
};

// 2. En mqtt.js - onMessageArrived()
if ('valores' in payload && payload.valores.humidity !== undefined) {
    updateHumidity(payload.valores.humidity);
}

// 3. En ui.js
export function updateHumidity(humidity) {
    STATE.currentHumidity = parseFloat(humidity);
    document.getElementById('humidityValue').textContent = 
        STATE.currentHumidity.toFixed(1) + '%';
}
```

## 🔧 Troubleshooting

### El navegador no carga los módulos ES6
- Asegúrate de usar un servidor web (Live Server)
- Los módulos ES6 no funcionan con `file://`

### Error de CORS
- Usa Live Server o un servidor web local
- No abras el HTML directamente

### No se conecta al MQTT
- Verifica que el broker esté disponible
- Comprueba el puerto WebSocket (8083)
- Revisa la consola del navegador para errores

### Los gráficos no se actualizan
- Verifica que lleguen mensajes MQTT
- Abre la consola del navegador (F12)
- Revisa el formato JSON de los mensajes

## 📝 Notas Adicionales

### Compatibilidad
- ✅ Chrome/Edge (Recomendado)
- ✅ Firefox
- ✅ Safari
- ⚠️ Requiere JavaScript habilitado

### Dependencias Externas (CDN)
- Chart.js 3.9.1
- Chart.js Plugin Annotation 2.1.0
- Paho MQTT 1.0.1

### Ventajas de la Arquitectura Modular
- ✅ Código más limpio y mantenible
- ✅ Fácil de debuggear
- ✅ Reutilizable
- ✅ Escalable
- ✅ Mejor organización
- ✅ Testing más sencillo

## 📄 Licencia

Proyecto educativo - Libre uso

## 👨‍💻 Autor

Sistema creado con Claude AI