/* ============================================================
   AgriMind — Frontend Script
   Features: API calls, offline fallback, charts, dark mode,
   session management, toast notifications, form validation
   ============================================================ */

'use strict';

// ---- Config ----
const API_BASE_URL = 'http://localhost:8080/api';
const STORAGE_KEYS = {
    sessionId: 'agrimind_session',
    darkMode: 'agrimind_dark',
    history: 'agrimind_history',
    lastData: 'agrimind_last_data',
};

// ---- State ----
let moistureChart = null;
let tempHumidChart = null;
let isBackendOnline = false;
let sessionHistory = [];

// ---- Session Management ----
function getSessionId() {
    let id = localStorage.getItem(STORAGE_KEYS.sessionId);
    if (!id) {
        id = 'SESSION_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9).toUpperCase();
        localStorage.setItem(STORAGE_KEYS.sessionId, id);
    }
    return id;
}

const SESSION_ID = getSessionId();

// ---- Page Navigation ----
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

    const targetPage = document.getElementById('page-' + pageId);
    if (targetPage) {
        targetPage.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const activeLink = document.querySelector(`[data-page="${pageId}"]`);
    if (activeLink) activeLink.classList.add('active');

    if (pageId === 'dashboard') {
        loadDashboardHistory();
    }
}

// ---- Toast Notifications ----
function showToast(message, type = 'info', duration = 4000) {
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const container = document.getElementById('toastContainer');

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
    toast.addEventListener('click', () => dismissToast(toast));

    container.appendChild(toast);

    setTimeout(() => dismissToast(toast), duration);
}

function dismissToast(toast) {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
}

// ---- Dark Mode ----
function initDarkMode() {
    const savedDark = localStorage.getItem(STORAGE_KEYS.darkMode);
    if (savedDark === 'true') {
        document.body.classList.add('dark');
        document.querySelector('.toggle-icon').textContent = '🌙';
    }
}

function toggleDarkMode() {
    const isDark = document.body.classList.toggle('dark');
    localStorage.setItem(STORAGE_KEYS.darkMode, isDark);
    document.querySelector('.toggle-icon').textContent = isDark ? '🌙' : '☀️';
    // Re-init charts on theme change
    if (moistureChart || tempHumidChart) {
        setTimeout(() => initCharts(getLocalHistory()), 50);
    }
}

// ---- Backend Health Check ----
async function checkBackendStatus() {
    const indicator = document.getElementById('backendStatus');
    try {
        const res = await fetch(`${API_BASE_URL}/farm/health`, {
            method: 'GET',
            signal: AbortSignal.timeout(3000)
        });
        if (res.ok) {
            isBackendOnline = true;
            indicator.classList.add('online');
            indicator.classList.remove('offline');
            indicator.title = 'Backend: Online';
        } else {
            throw new Error('Non-OK response');
        }
    } catch {
        isBackendOnline = false;
        indicator.classList.add('offline');
        indicator.classList.remove('online');
        indicator.title = 'Backend: Offline (using local mode)';
    }
}

// ---- Form Validation ----
function validateForm() {
    let valid = true;

    const fields = [
        { id: 'soilType', errId: 'err-soilType', label: 'Soil type', required: true },
        { id: 'moisture', errId: 'err-moisture', label: 'Moisture', min: 0, max: 100 },
        { id: 'temperature', errId: 'err-temperature', label: 'Temperature', min: -10, max: 50 },
        { id: 'humidity', errId: 'err-humidity', label: 'Humidity', min: 0, max: 100 },
    ];

    fields.forEach(field => {
        const el = document.getElementById(field.id);
        const errEl = document.getElementById(field.errId);
        const val = el.value.trim();

        el.classList.remove('error');
        errEl.textContent = '';

        if (field.required && !val) {
            errEl.textContent = `${field.label} is required.`;
            el.classList.add('error');
            valid = false;
            return;
        }

        if (field.min !== undefined) {
            const num = parseFloat(val);
            if (val === '' || isNaN(num)) {
                errEl.textContent = `${field.label} is required.`;
                el.classList.add('error');
                valid = false;
            } else if (num < field.min || num > field.max) {
                errEl.textContent = `${field.label} must be between ${field.min} and ${field.max}.`;
                el.classList.add('error');
                valid = false;
            }
        }
    });

    return valid;
}

// ---- Progress Bar Updater ----
function updateProgressBars() {
    const moistureVal = parseFloat(document.getElementById('moisture').value) || 0;
    const humidityVal = parseFloat(document.getElementById('humidity').value) || 0;

    updateBar('moistureBar', moistureVal);
    updateBar('humidityBar', humidityVal);
}

function updateBar(barId, value) {
    const bar = document.getElementById(barId);
    if (!bar) return;
    const clamped = Math.min(100, Math.max(0, value));
    bar.style.width = clamped + '%';
    bar.className = 'progress-bar';
    if (clamped < 35 || clamped > 85) bar.classList.add('danger');
    else if (clamped < 40 || clamped > 75) bar.classList.add('warn');
}

// ---- Local Prediction (Offline Fallback) ----
function generateLocalPredictions(data) {
    const { moisture, temperature, soilType, humidity } = data;

    let irrigation;
    if (moisture < 30) {
        irrigation = 'IMMEDIATE IRRIGATION REQUIRED — Soil moisture critically low. Irrigate with 40-50mm water immediately.';
    } else if (moisture < 50) {
        irrigation = 'IRRIGATION RECOMMENDED — Moisture below optimal. Schedule irrigation of 20-30mm within 24 hours.';
    } else if (moisture < 70) {
        irrigation = 'NO IRRIGATION NEEDED — Soil moisture is at optimal level. Monitor daily.';
    } else {
        irrigation = 'HALT IRRIGATION — Soil moisture is high. Risk of waterlogging and root rot. Ensure proper drainage.';
    }

    const soil = soilType.toLowerCase();
    let crop;
    if (soil.includes('clay')) {
        crop = temperature >= 20 ? 'Rice, Wheat, Sugarcane — Clay soil retains moisture well, suitable for water-intensive crops.'
            : 'Wheat, Barley, Mustard — Cool conditions with clay are ideal for winter cereals.';
    } else if (soil.includes('sandy')) {
        crop = temperature >= 25 ? 'Groundnut, Watermelon, Cowpea — Sandy soil with warm temperatures favors root crops and legumes.'
            : 'Carrot, Radish, Potato — Sandy loam in cooler temps is excellent for root vegetables.';
    } else if (soil.includes('black')) {
        crop = 'Cotton, Soybean, Sunflower, Jowar — Black cotton soils are mineral-rich, ideal for these crops.';
    } else if (soil.includes('red') || soil.includes('laterite')) {
        crop = 'Coffee, Tea, Groundnut, Millet — Red soils suit tropical crops with adequate fertilization.';
    } else {
        crop = 'Maize, Soybean, Tomato, Potato — Loamy soil is the most versatile for a wide range of crops.';
    }

    let fertilizer;
    if (soil.includes('clay')) {
        fertilizer = 'NPK 10-26-26 (Phosphorus-rich for clay). Apply 120 kg/ha.';
    } else if (soil.includes('sandy')) {
        fertilizer = 'NPK 20-20-20 (Balanced) + Organic compost 5 tons/ha. Split application recommended.';
    } else if (soil.includes('black')) {
        fertilizer = 'NPK 12-32-16 (Potassium-rich). Apply 80 kg/ha.';
    } else if (soil.includes('red') || soil.includes('laterite')) {
        fertilizer = 'NPK 17-17-17 + Lime application to correct acidity.';
    } else {
        fertilizer = 'NPK 14-14-14 (Balanced blend). Apply 100 kg/ha.';
    }

    let alertLevel = 'NORMAL';
    if (moisture < 35 || moisture > 85) alertLevel = 'WARNING';
    if (humidity > 85) alertLevel = 'CAUTION';

    const explanation = `[OFFLINE MODE] Analysis: ${soilType} soil, ${moisture}% moisture, ${temperature}°C, ${humidity}% humidity. ${
        moisture < 30 ? 'Critical moisture deficit — urgent irrigation needed.' :
        moisture > 70 ? 'Excess moisture — check drainage.' :
        'Moisture within normal range.'
    } All recommendations generated locally.`;

    return { irrigation, cropRecommendation: crop, fertilizerRecommendation: fertilizer, explanation, alertLevel, success: true };
}

// ---- Save to Local Storage ----
function saveToLocalStorage(formData, prediction) {
    const entry = {
        ...formData,
        ...prediction,
        sessionId: SESSION_ID,
        createdAt: new Date().toISOString(),
    };

    let history = getLocalHistory();
    history.unshift(entry);
    if (history.length > 50) history = history.slice(0, 50);
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
    localStorage.setItem(STORAGE_KEYS.lastData, JSON.stringify(entry));
    return entry;
}

function getLocalHistory() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.history) || '[]');
    } catch {
        return [];
    }
}

// ---- Save Farm Data (API or fallback) ----
async function saveFarmData(formData) {
    const payload = { ...formData, sessionId: SESSION_ID };

    if (isBackendOnline) {
        try {
            const res = await fetch(`${API_BASE_URL}/farm/save`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(8000)
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.message || 'Server error');
            }

            const data = await res.json();
            showToast('Data saved to server successfully! ✓', 'success');
            saveToLocalStorage(formData, data.prediction);
            return data.prediction;
        } catch (err) {
            console.warn('Backend save failed, using local fallback:', err.message);
            isBackendOnline = false;
            document.getElementById('backendStatus').classList.remove('online');
            document.getElementById('backendStatus').classList.add('offline');
        }
    }

    // Offline fallback
    const prediction = generateLocalPredictions(formData);
    saveToLocalStorage(formData, prediction);
    showToast('Saved locally (backend offline)', 'warning');
    return prediction;
}

// ---- Alert System ----
function showAlerts(data, alertLevel) {
    const container = document.getElementById('alertContainer');
    container.innerHTML = '';

    const alerts = [];

    if (data.moisture < 35) {
        alerts.push({ type: 'danger', icon: '🚨', text: `Critical moisture alert: ${data.moisture}% is dangerously low. Immediate irrigation required to prevent crop loss.` });
    } else if (data.moisture > 85) {
        alerts.push({ type: 'danger', icon: '🚨', text: `Waterlogging risk: ${data.moisture}% moisture is critically high. Halt all irrigation and improve field drainage immediately.` });
    } else if (data.moisture < 40 || data.moisture > 75) {
        alerts.push({ type: 'warning', icon: '⚠️', text: `Moisture at ${data.moisture}% is outside the optimal 40–75% range. Monitor and adjust irrigation schedule.` });
    }

    if (data.humidity > 85) {
        alerts.push({ type: 'warning', icon: '💨', text: `High humidity (${data.humidity}%) increases risk of fungal diseases and blight. Inspect crops and consider fungicide application.` });
    }
    if (data.temperature > 40) {
        alerts.push({ type: 'danger', icon: '🌡️', text: `Extreme heat stress: ${data.temperature}°C. Consider shade nets and increase irrigation frequency.` });
    }
    if (data.temperature < 5) {
        alerts.push({ type: 'warning', icon: '❄️', text: `Cold stress: ${data.temperature}°C. Protect crops with mulching or frost covers.` });
    }

    if (alerts.length === 0) {
        alerts.push({ type: 'success', icon: '✅', text: 'All sensor values within normal operating range. Continue standard monitoring.' });
    }

    alerts.forEach(a => {
        const div = document.createElement('div');
        div.className = `alert alert-${a.type}`;
        div.innerHTML = `<span class="alert-icon">${a.icon}</span><span>${a.text}</span>`;
        container.appendChild(div);
    });
}

// ---- Chart.js Initialization ----
function getChartDefaults() {
    const isDark = document.body.classList.contains('dark');
    return {
        gridColor: isDark ? 'rgba(76,195,104,0.08)' : 'rgba(39,164,69,0.08)',
        textColor: isDark ? '#a3d4ac' : '#3d6b47',
        tickColor: isDark ? '#5e8f68' : '#7aab85',
    };
}

function initCharts(historyData) {
    if (moistureChart) { moistureChart.destroy(); moistureChart = null; }
    if (tempHumidChart) { tempHumidChart.destroy(); tempHumidChart = null; }

    const recent = historyData.slice(0, 10).reverse();
    const labels = recent.map((_, i) => `Entry ${i + 1}`);
    const moistureData = recent.map(d => d.moisture ?? d.moisture);
    const tempData = recent.map(d => d.temperature);
    const humidData = recent.map(d => d.humidity);

    const { gridColor, textColor, tickColor } = getChartDefaults();
    const chartOptions = (yLabel) => ({
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: { color: textColor, font: { family: 'DM Sans', size: 12 }, boxWidth: 12 }
            },
            tooltip: {
                backgroundColor: 'rgba(13,40,24,0.85)',
                titleColor: '#80db94',
                bodyColor: '#d4f5dc',
                cornerRadius: 8,
                padding: 10,
            }
        },
        scales: {
            x: {
                ticks: { color: tickColor, font: { size: 11 } },
                grid: { color: gridColor }
            },
            y: {
                title: { display: true, text: yLabel, color: textColor, font: { size: 11 } },
                ticks: { color: tickColor, font: { size: 11 } },
                grid: { color: gridColor }
            }
        },
        elements: {
            point: { radius: 4, hoverRadius: 6 },
            line: { tension: 0.35 }
        }
    });

    // Moisture Chart
    const mCtx = document.getElementById('moistureChart').getContext('2d');
    moistureChart = new Chart(mCtx, {
        type: 'line',
        data: {
            labels,
            datasets: [{
                label: 'Soil Moisture (%)',
                data: moistureData,
                borderColor: '#27a445',
                backgroundColor: 'rgba(39,164,69,0.12)',
                fill: true,
                borderWidth: 2,
            }]
        },
        options: chartOptions('Moisture (%)')
    });

    // Temp + Humidity Chart
    const tCtx = document.getElementById('tempHumidChart').getContext('2d');
    tempHumidChart = new Chart(tCtx, {
        type: 'line',
        data: {
            labels,
            datasets: [
                {
                    label: 'Temperature (°C)',
                    data: tempData,
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245,158,11,0.1)',
                    fill: false,
                    borderWidth: 2,
                    yAxisID: 'y',
                },
                {
                    label: 'Humidity (%)',
                    data: humidData,
                    borderColor: '#60a5fa',
                    backgroundColor: 'rgba(96,165,250,0.1)',
                    fill: false,
                    borderWidth: 2,
                    yAxisID: 'y',
                }
            ]
        },
        options: chartOptions('Value')
    });
}

// ---- Update Dashboard ----
function updateDashboard(formData, prediction) {
    // Update prediction cards
    document.getElementById('val-irrigation').textContent = prediction.irrigation || prediction.irrigationRec || '—';
    document.getElementById('val-crop').textContent = prediction.cropRecommendation || prediction.cropRec || '—';
    document.getElementById('val-fertilizer').textContent = prediction.fertilizerRecommendation || prediction.fertilizerRec || '—';

    // Status badge for irrigation card
    const alertLevel = prediction.alertLevel || 'NORMAL';
    const statusEl = document.getElementById('status-irrigation');
    if (alertLevel === 'WARNING' || alertLevel === 'DANGER') {
        statusEl.textContent = 'Alert';
        statusEl.className = 'card-status status-warning';
    } else {
        statusEl.textContent = 'Normal';
        statusEl.className = 'card-status status-ok';
    }

    // Show alerts
    showAlerts(formData, alertLevel);

    // Update explanation
    const explanation = prediction.explanation;
    if (explanation) {
        document.getElementById('explanationText').textContent = explanation;
        document.getElementById('explanationCard').style.display = 'block';
    }

    // Update charts
    const history = getLocalHistory();
    initCharts(history);
}

// ---- Load Dashboard History ----
function loadDashboardHistory() {
    const history = getLocalHistory();

    if (history.length === 0) {
        showAlerts({ moisture: 50, humidity: 60, temperature: 25 }, 'NORMAL');
        initCharts([]);
        return;
    }

    // Show last prediction
    const last = history[0];
    document.getElementById('val-irrigation').textContent = last.irrigation || last.irrigationRec || '—';
    document.getElementById('val-crop').textContent = last.cropRecommendation || last.cropRec || '—';
    document.getElementById('val-fertilizer').textContent = last.fertilizerRecommendation || last.fertilizerRec || '—';

    if (last.explanation) {
        document.getElementById('explanationText').textContent = last.explanation;
        document.getElementById('explanationCard').style.display = 'block';
    }

    showAlerts(last, last.alertLevel || 'NORMAL');
    initCharts(history);
}

// ---- Show Last Saved Data ----
function showLastData() {
    const lastData = localStorage.getItem(STORAGE_KEYS.lastData);
    if (!lastData) return;

    try {
        const d = JSON.parse(lastData);
        const card = document.getElementById('lastDataCard');
        const content = document.getElementById('lastDataContent');
        const dt = new Date(d.createdAt).toLocaleString();

        content.innerHTML = `
            <div><span>Soil:</span> ${d.soilType || '—'}</div>
            <div><span>Moisture:</span> ${d.moisture}%</div>
            <div><span>Temperature:</span> ${d.temperature}°C</div>
            <div><span>Humidity:</span> ${d.humidity}%</div>
            <div style="font-size:0.75rem; color:var(--text-muted); margin-top:0.5rem">📅 ${dt}</div>
        `;
        card.style.display = 'block';
    } catch {
        // ignore
    }
}

// ---- Simulate Random Data ----
function simulateData() {
    const soilTypes = ['Loamy', 'Clay', 'Sandy', 'Black', 'Red Laterite', 'Silty'];
    const randomSoil = soilTypes[Math.floor(Math.random() * soilTypes.length)];
    const randomMoisture = (Math.random() * 95 + 5).toFixed(1);
    const randomTemp = (Math.random() * 45 + (-5)).toFixed(1);
    const randomHumidity = (Math.random() * 90 + 10).toFixed(1);

    document.getElementById('soilType').value = randomSoil;
    document.getElementById('moisture').value = randomMoisture;
    document.getElementById('temperature').value = randomTemp;
    document.getElementById('humidity').value = randomHumidity;

    updateProgressBars();
    showToast('Random values generated for simulation 🎲', 'info', 3000);
}

// ---- Clear Form ----
function clearForm() {
    document.getElementById('farmForm').reset();
    document.getElementById('moistureBar').style.width = '0';
    document.getElementById('humidityBar').style.width = '0';
    ['err-soilType', 'err-moisture', 'err-temperature', 'err-humidity'].forEach(id => {
        document.getElementById(id).textContent = '';
    });
    ['soilType', 'moisture', 'temperature', 'humidity'].forEach(id => {
        document.getElementById(id).classList.remove('error');
    });
}

// ---- Set Loading State ----
function setLoading(loading) {
    const btn = document.getElementById('submitBtn');
    const loader = document.getElementById('btnLoader');
    const btnText = btn.querySelector('.btn-text');
    btn.disabled = loading;
    if (loading) {
        loader.classList.remove('hidden');
        btnText.textContent = 'Analyzing...';
    } else {
        loader.classList.add('hidden');
        btnText.textContent = 'Analyze & Save';
    }
}

// ---- Form Submit Handler ----
async function handleFormSubmit(e) {
    e.preventDefault();

    if (!validateForm()) {
        showToast('Please fix form errors before submitting.', 'error');
        return;
    }

    const formData = {
        soilType: document.getElementById('soilType').value,
        moisture: parseFloat(document.getElementById('moisture').value),
        temperature: parseFloat(document.getElementById('temperature').value),
        humidity: parseFloat(document.getElementById('humidity').value),
    };

    setLoading(true);

    try {
        const prediction = await saveFarmData(formData);
        updateDashboard(formData, prediction);
        showLastData();
        showPage('dashboard');
    } catch (err) {
        showToast('Unexpected error: ' + err.message, 'error');
        console.error(err);
    } finally {
        setLoading(false);
    }
}

// ---- Event Listeners ----
document.addEventListener('DOMContentLoaded', () => {
    // Init dark mode
    initDarkMode();

    // Check backend
    checkBackendStatus();
    setInterval(checkBackendStatus, 30000);

    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            const page = e.currentTarget.dataset.page;
            if (page) showPage(page);
        });
    });

    // Dark mode toggle
    document.getElementById('darkToggle').addEventListener('click', toggleDarkMode);

    // Form submit
    document.getElementById('farmForm').addEventListener('submit', handleFormSubmit);

    // Simulate button
    document.getElementById('simulateBtn').addEventListener('click', simulateData);

    // Clear button
    document.getElementById('clearBtn').addEventListener('click', clearForm);

    // Progress bar live update
    ['moisture', 'humidity'].forEach(id => {
        document.getElementById(id).addEventListener('input', updateProgressBars);
    });

    // Load last data on startup
    showLastData();

    // Init empty charts
    initCharts(getLocalHistory());
});
