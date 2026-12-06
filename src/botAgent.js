
// AGENTE INTELIGENTE PARA LA DETECCIÓN DE BOTS
// Algoritmo de aprendizaje supervisado KNN

// Dataset sintético de entrenamiento.
// x = [duración total, mayor intervalo entre campos]
// Los tiempos están expresados en segundos.

const examples = [

    // Comportamientos de bots
    { x: [0, 0], label: 'bot' },
    { x: [0.15, 0.07], label: 'bot' },
    { x: [0.3, 0.12], label: 'bot' },
    { x: [0.6, 0.25], label: 'bot' },
    { x: [0.9, 0.4], label: 'bot' },

    // Comportamientos humanos
    { x: [2, 0.8], label: 'humano' },
    { x: [3.5, 1.5], label: 'humano' },
    { x: [5, 2], label: 'humano' },
    { x: [8, 4], label: 'humano' },
    { x: [15, 8], label: 'humano' }
];

export function analyzeBot(moments) {

    const fields = [
        'origin',
        'destination',
        'date',
        'passengers'
    ];

    // Comprobar que existen suficientes datos
    if (!fields.every(f => Number.isFinite(moments[f]))) {
        return {
            suspicious: false,
            evaluated: false
        };
    }

    // Ordenar los tiempos de interacción
    const times = fields
        .map(f => moments[f])
        .sort((a, b) => a - b);

    // Duración total del llenado
    const duration = (times[3] - times[0]) / 1000;

    // Mayor intervalo entre campos
    const maxGap = Math.max(
        ...times.slice(1).map(
            (t, i) => (t - times[i]) / 1000
        )
    );

    // Calcular distancias euclidianas
    const neighbors = examples.map(({ x, label }) => ({
        label,
        distance: Math.hypot(
            duration - x[0],
            maxGap - x[1]
        )
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 3);

    // Votación de los tres vecinos más cercanos
    const votes = neighbors.filter(
        n => n.label === 'bot'
    ).length;

    // Resultado de la clasificación
    return {
        suspicious: votes >= 2,
        evaluated: true,
        duration,
        maxGap,
        votes
    };
}
