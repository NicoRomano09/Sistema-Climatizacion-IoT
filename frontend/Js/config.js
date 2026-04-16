// Configuración del sistema
export const CONFIG = {
    mqtt: {
        defaultBroker: 'broker.emqx.io',
        defaultPort: 8083,
        defaultTopic: 'esp32/nodo1/#',
        controlTopic: 'esp32/clima/control'
    },
    temperature: {
        defaultTarget: 22,
        min: 16,
        max: 30,
        comfortMin: 20,
        comfortMax: 24
    },
    charts: {
        maxDataPoints: 30,
        maxSensorPoints: 50,
        animationDuration: 750
    },
    logs: {
        maxEntries: 100
    }
};

// Estados del sistema
export const STATE = {
    client: null,
    currentTemp: null,
    targetTemp: 22,
    heatingActive: false,
    coolingActive: false,
    autoMode: true,
    manualOverride: false
};

// Datos de los gráficos
export const chartData = {
    temp: {
        labels: [],
        values: []
    },
    sensor: {
        labels: [],
        values: []
    }
};