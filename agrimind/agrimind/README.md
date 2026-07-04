# 🌾 AgriMind — Smart Agriculture Decision Support System

A full-stack AI-powered agriculture advisory platform built with **Java Spring Boot**, **MySQL**, and **Vanilla JS**. Provides real-time recommendations for irrigation, crop selection, and fertilizer application based on sensor data inputs.

---

## 📁 Project Structure

```
agrimind/
├── backend/                        # Spring Boot REST API
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/agrimind/
│       │   ├── AgriMindApplication.java
│       │   ├── config/WebConfig.java
│       │   ├── controller/FarmController.java
│       │   ├── dto/FarmDataRequest.java
│       │   ├── dto/PredictionResponse.java
│       │   ├── model/FarmData.java
│       │   ├── model/SensorHistory.java
│       │   ├── repository/FarmDataRepository.java
│       │   ├── repository/SensorHistoryRepository.java
│       │   └── service/PredictionService.java
│       └── resources/
│           └── application.properties
├── database/
│   └── schema.sql                  # MySQL setup script
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
└── README.md
```

---

## 🛠️ Prerequisites

| Tool | Version | Download |
|------|---------|----------|
| Java JDK | 17+ | https://adoptium.net |
| Maven | 3.8+ | https://maven.apache.org |
| MySQL | 8.0+ | https://dev.mysql.com/downloads |
| Browser | Any modern | — |

---

## 🚀 Setup Instructions

### Step 1 — Install Java 17

**Windows/macOS/Linux:**
Download and install from: https://adoptium.net/temurin/releases/

Verify:
```bash
java -version
# Expected: openjdk version "17.x.x"
```

### Step 2 — Install Maven

**macOS (Homebrew):**
```bash
brew install maven
```

**Ubuntu/Debian:**
```bash
sudo apt install maven
```

**Windows:**
Download from https://maven.apache.org/download.cgi, extract, and add `bin/` to PATH.

Verify:
```bash
mvn -version
```

### Step 3 — Setup MySQL

**Start MySQL** and log in as root:
```bash
mysql -u root -p
```

**Run the schema script:**
```bash
mysql -u root -p < database/schema.sql
```

Or paste the SQL manually:
```sql
CREATE DATABASE IF NOT EXISTS agri_system;
USE agri_system;
-- (see database/schema.sql for full script)
```

> ⚠️ The default credentials are `root` / `root123`. If your MySQL root password differs, update `backend/src/main/resources/application.properties`.

### Step 4 — Run the Backend

```bash
cd backend
mvn spring-boot:run
```

Expected output:
```
  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
Started AgriMindApplication in 3.x seconds
Tomcat started on port(s): 8080
```

Test the API health endpoint:
```bash
curl http://localhost:8080/api/farm/health
```

Expected:
```json
{"status":"UP","service":"AgriMind Backend","version":"1.0.0"}
```

### Step 5 — Run the Frontend

Simply open the file in your browser:

```bash
# macOS
open frontend/index.html

# Linux
xdg-open frontend/index.html

# Windows
start frontend/index.html
```

Or use a simple local server (optional):
```bash
cd frontend
npx serve .
# Open http://localhost:3000
```

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/farm/predict` | Generate prediction (no save) |
| `POST` | `/api/farm/save` | Generate prediction + save to DB |
| `GET` | `/api/farm/history/{sessionId}` | Get session history |
| `GET` | `/api/farm/health` | Health check |

### Example Request Body (`/api/farm/predict` or `/api/farm/save`):

```json
{
  "soilType": "Loamy",
  "moisture": 45.5,
  "temperature": 28.0,
  "humidity": 65.0,
  "sessionId": "MY_SESSION_001"
}
```

---

## ✨ Features

- 🧠 **AI Decision Engine** — Rule-based agronomic logic for 6 soil types
- 💧 **Irrigation Recommendations** — 4-tier moisture threshold system
- 🌱 **Crop Advisor** — Temperature + soil type matrix
- 🧪 **Fertilizer Guide** — Soil-specific NPK recommendations
- 📊 **Live Charts** — Chart.js moisture and temperature/humidity trends
- 🔔 **Smart Alerts** — Warnings for critical moisture (< 35% or > 85%)
- 🌙 **Dark Mode** — Persistent dark/light theme toggle
- 📱 **Responsive** — Mobile-first design
- 🔌 **Offline Mode** — Works without backend using localStorage fallback
- 💾 **Session Persistence** — All data saved locally per browser session

---

## ⚙️ Configuration

Edit `backend/src/main/resources/application.properties` to change:

```properties
# Change port (default: 8080)
server.port=8080

# Change DB credentials
spring.datasource.url=jdbc:mysql://localhost:3306/agri_system
spring.datasource.username=root
spring.datasource.password=root123
```

Edit `frontend/script.js` line 1 to change API URL:
```javascript
const API_BASE_URL = 'http://localhost:8080/api';
```

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| `Access denied for user 'root'@'localhost'` | Check MySQL password in `application.properties` |
| `Communications link failure` | Ensure MySQL is running: `sudo systemctl start mysql` |
| `Port 8080 already in use` | Change `server.port` or kill existing process |
| Frontend shows "Offline" indicator | Backend not running; offline mode activates automatically |
| Charts empty | Submit at least one data entry first |

---

## 📄 License

MIT License — Free to use, modify, and distribute.
