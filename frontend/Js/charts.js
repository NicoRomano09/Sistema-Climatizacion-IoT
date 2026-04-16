import { CONFIG, chartData } from './config.js';

/**
 * Inicializar gráfico de temperatura
 */
export function initTempChart() {
    return new Chart(document.getElementById('tempChart'), {
        type: 'line',
        data: {
            labels: chartData.temp.labels,
            datasets: [
                {
                    label: 'Temperatura Actual',
                    data: chartData.temp.values,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    tension: 0.4,
                    fill: true,
                    borderWidth: 3
                },
                {
                    label: 'Temperatura Ideal (20-24°C)',
                    data: [22],
                    borderColor: 'rgba(16, 185, 129, 0.8)',
                    backgroundColor: 'rgba(16, 185, 129, 0.2)',
                    borderWidth: 3,
                    fill: true,
                    pointRadius: 0,
                    hidden: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { 
                    display: true,
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        generateLabels: function(chart) {
                            return [
                                {
                                    text: 'Temperatura Actual',
                                    fillStyle: '#ef4444',
                                    strokeStyle: '#ef4444',
                                    lineWidth: 3,
                                    hidden: false,
                                    index: 0
                                },
                                {
                                    text: 'Temperatura Ideal (20-24°C)',
                                    fillStyle: 'rgba(16, 185, 129, 0.5)',
                                    strokeStyle: 'rgba(16, 185, 129, 0.8)',
                                    lineWidth: 3,
                                    hidden: false,
                                    index: 1
                                }
                            ];
                        }
                    }
                },
                annotation: {
                    annotations: {
                        comfortZone: {
                            type: 'box',
                            yMin: 20,
                            yMax: 24,
                            backgroundColor: 'rgba(16, 185, 129, 0.2)',
                            borderColor: 'rgba(16, 185, 129, 0.5)',
                            borderWidth: 1
                        }
                    }
                }
            },
            scales: {
                y: { 
                    beginAtZero: true,
                    min: 0,
                    max: 45
                }
            },
            animation: { duration: CONFIG.charts.animationDuration }
        }
    });
}

/**
 * Inicializar gráfico de sensor
 */
export function initSensorChart() {
    return new Chart(document.getElementById('sensorChart'), {
        type: 'line',
        data: {
            labels: chartData.sensor.labels,
            datasets: [{
                label: 'Lecturas del Sensor',
                data: chartData.sensor.values,
                borderColor: '#8b5cf6',
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                tension: 0.3,
                fill: true,
                borderWidth: 2,
                pointRadius: 3,
                pointHoverRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: true }
            },
            scales: {
                y: { 
                    beginAtZero: false,
                    title: {
                        display: true,
                        text: 'Temperatura (°C)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Tiempo'
                    }
                }
            }
        }
    });
}

/**
 * Actualizar datos del gráfico de temperatura
 */
export function updateTempChartData(temp, chart) {
    const now = new Date().toLocaleTimeString();
    
    chartData.temp.labels.push(now);
    chartData.temp.values.push(temp);

    if (chartData.temp.labels.length > CONFIG.charts.maxDataPoints) {
        chartData.temp.labels.shift();
        chartData.temp.values.shift();
    }

    chart.update();
}

/**
 * Actualizar datos del gráfico de sensor
 */
export function updateSensorChartData(temp, chart) {
    const now = new Date().toLocaleTimeString();
    
    chartData.sensor.labels.push(now);
    chartData.sensor.values.push(temp);

    if (chartData.sensor.labels.length > CONFIG.charts.maxSensorPoints) {
        chartData.sensor.labels.shift();
        chartData.sensor.values.shift();
    }

    chart.update();
}

/**
 * Actualizar estadísticas de temperatura
 */
export function updateTemperatureStats() {
    if (chartData.sensor.values.length === 0) return;

    const min = Math.min(...chartData.sensor.values);
    const max = Math.max(...chartData.sensor.values);
    const avg = chartData.sensor.values.reduce((a, b) => a + b, 0) / chartData.sensor.values.length;

    document.getElementById('tempMin').textContent = min.toFixed(1);
    document.getElementById('tempMax').textContent = max.toFixed(1);
    document.getElementById('tempAvg').textContent = avg.toFixed(1);
}