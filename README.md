# 🚆 AI-Enabled Railway Reservation System
### CI/CD Automation • Containerized Microservices • Real-Time Observability • JMeter Load Testing

A modern, production-grade Railway Reservation System built with **Java 21 Spring Boot 3**, **Python 3.12 FastAPI + LangChain + Groq LLM**, and a **Next.js 14 React + Tailwind CSS** frontend. Fully containerized with **Docker Compose**, monitored in real-time with **Prometheus & Grafana**, and automated via a **Jenkins CI/CD Pipeline**.

---

## 🏛 System Architecture

```
                          ┌────────────────────────────────┐
                          │    Next.js 14 Frontend UI      │
                          │     (Port 3000 / Web Client)   │
                          └───────┬────────────────┬───────┘
                                  │                │
                      REST API /  │                │ Natural Language Queries
                                  ▼                ▼
┌──────────────────────────────────────┐     ┌──────────────────────────────────────┐
│  Spring Boot 3 Backend API (Java 21) │◄────┤     FastAPI AI Microservice (Py 3.12)│
│       (Port 8080 / Actuator)         │Tool │       LangChain + Groq LLM           │
└──────────────────┬───────────────────┘Calls└──────────────────┬───────────────────┘
                   │                                            │
        JDBC / JPA │                                            │
                   ▼                                            │ /metrics
┌──────────────────────────────────────┐                        │
│   PostgreSQL 16 Relational DB        │                        │
│     (Port 5432 / Adminer: 8082)      │                        │
└──────────────────────────────────────┘                        │
                   ▲                                            │
                   │ Telemetry                                  ▼
┌──────────────────┴────────────────────────────────────────────────────────────────┐
│                           Observability Stack                                     │
│  • Prometheus (Port 9090) ── Scrapes :8080/actuator/prometheus & :8000/metrics    │
│  • Grafana (Port 3001)    ── Real-time JVM, HTTP throughput, and latency charts   │
│  • cAdvisor & Node Exporter ── Container and Host Infrastructure Telemetry       │
└───────────────────────────────────────────────────────────────────────────────────┘
```

---

## 🌐 Quick Access URLs

| Service / Portal | URL | Credentials / Notes |
| :--- | :--- | :--- |
| **Passenger Web UI** | `http://localhost:3000` | Search trains, book tickets, check PNR |
| **AI Travel Assistant** | `http://localhost:3000/assistant` | Sidecar: `sidecar://ai-assistant` |
| **Observability Portal** | `http://localhost:3000/admin` | System health overview |
| **Backend REST API** | `http://localhost:8080/api/trains` | Spring Boot 3 REST service |
| **Backend Actuator Health** | `http://localhost:8080/actuator/health` | Service health details |
| **Backend Prometheus Metrics**| `http://localhost:8080/actuator/prometheus` | Raw Micrometer Prometheus feed |
| **AI Microservice Health** | `http://localhost:8000/health` | FastAPI health status |
| **AI Prometheus Metrics** | `http://localhost:8000/metrics` | FastAPI Prometheus metrics |
| **PostgreSQL Web GUI (Adminer)**| `http://localhost:8082` | **System:** PostgreSQL, **Server:** `postgres`, **User:** `railway`, **Pass:** `railway_pass`, **DB:** `railway` |
| **Prometheus Dashboard** | `http://localhost:9090` | PromQL console & Targets |
| **Grafana Dashboards** | `http://localhost:3001` | **User:** `admin`, **Password:** `admin` |

---

## 🔑 Environment Configuration (`.env`)

A comprehensive `.env` file is generated in the root directory. To customize API keys or ports:

```bash
# 1. Groq LLM Settings (Free API key at https://console.groq.com)
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile

# 2. Service Endpoints
BACKEND_URL=http://backend:8080/api
NEXT_PUBLIC_BACKEND_URL=http://localhost:8080
NEXT_PUBLIC_AI_URL=http://localhost:8000

# 3. PostgreSQL Database
POSTGRES_DB=railway
POSTGRES_USER=railway
POSTGRES_PASSWORD=railway_pass
SPRING_DATASOURCE_URL=jdbc:postgresql://postgres:5432/railway
SPRING_DATASOURCE_USERNAME=railway
SPRING_DATASOURCE_PASSWORD=railway_pass

# 4. Observability Credentials
GRAFANA_ADMIN_USER=admin
GRAFANA_ADMIN_PASSWORD=admin
```

> **Note on AI Assistant Fallback:** If `GROQ_API_KEY` is not provided or upstream rate limits are encountered, the AI assistant automatically falls back to an internal rule-based engine that queries the backend train database directly. Train booking and search remain 100% operational regardless of Groq availability.

---

## 🗄 How to View & Manage the PostgreSQL Database

You have two easy methods to inspect the database in real-time:

### Method 1: Web GUI via Adminer (Recommended)
1. Open **`http://localhost:8082`** in your browser.
2. Enter the login parameters:
   - **System:** `PostgreSQL`
   - **Server:** `postgres`
   - **Username:** `railway`
   - **Password:** `railway_pass`
   - **Database:** `railway`
3. Click **Login**. You can browse tables (`trains`, `reservations`), inspect seed rows, view real-time bookings, and execute SQL queries.

### Method 2: Command-Line via `psql`
```bash
docker exec -it railway-postgres psql -U railway -d railway
```
Useful SQL queries:
```sql
-- View all seeded trains
SELECT id, train_number, name, source_station, destination_station, departure_time, total_seats, fare FROM trains;

-- View all live passenger reservations
SELECT id, reservation_code, passenger_name, seat_class, status, created_at FROM reservations;
```

---

## 🚀 Running the Full Stack with Docker Compose

To start all 9 containerized services:

```bash
# 1. Start all services in detached mode
docker compose up -d

# 2. Check live container status
docker compose ps

# 3. View logs for any service
docker compose logs -f backend
docker compose logs -f ai
docker compose logs -f frontend

# 4. Stop and remove containers
docker compose down
```

---

## 🧪 Testing Backend REST APIs via CLI

```bash
# Check Backend Health
curl http://localhost:8080/actuator/health

# List all active trains
curl http://localhost:8080/api/trains

# Search trains between Pune and Mumbai
curl "http://localhost:8080/api/trains/search?source=Pune&destination=Mumbai"

# Check seat availability for Train #1
curl http://localhost:8080/api/trains/1/availability

# Create a new reservation
curl -X POST http://localhost:8080/api/reservations \
  -H "Content-Type: application/json" \
  -d '{"trainId": 1, "passengerName": "Ananya Roy", "seatClass": "AC"}'

# Ask AI Travel Assistant
curl -X POST http://localhost:8000/assistant \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Which train leaves earliest from Pune to Mumbai?"}'
```

---

## ⚡ Apache JMeter Load Testing

Automated load test plans are located under `jmeter/railway_load_test.jmx`.

### Running Non-GUI Load Tests:
```bash
# Run 10-thread baseline smoke test
jmeter -n -t jmeter/railway_load_test.jmx -l jmeter/smoke_results.jtl -e -o jmeter/html_report

# Run high-concurrency stress test with parameter overrides
jmeter -n -t jmeter/railway_load_test.jmx \
  -JHOST=localhost -JPORT=8080 -JAI_PORT=8000 -JTHREADS=50 -JRAMPUP=30 \
  -l jmeter/stress_results.jtl -e -o jmeter/stress_report
```

### Bottleneck Analysis Methodology:
1. **Connection Pool Contention:** Under 50+ concurrent booking threads, monitor `hikaricp_connections_active` in Grafana. If active connections equal `maximum-pool-size` and `hikaricp_connections_pending > 0`, increase connection pool size.
2. **ACID Locking:** The transactional reservation service locks and decrements seats atomically (`train.totalSeats - 1`). Concurrent reservations when `totalSeats = 0` immediately throw HTTP 409 Conflict, ensuring zero overbooking.
3. **AI Latency Decoupling:** External Groq API calls take 400-900ms. Running AI tests separately ensures LLM rate limits do not block core ticketing throughput.

---

## 🔄 Jenkins CI/CD Pipeline

The included `Jenkinsfile` automates:
1. **Source Checkout** from Git.
2. **Repository & Config Validation**.
3. **Maven Compilation & Unit Tests** (`ReservationServiceTest`).
4. **Next.js Production Build & TypeScript Verification**.
5. **Python Syntax Verification** (`py_compile`).
6. **Multi-stage Docker Image Creation** (`railway-backend`, `railway-ai`, `railway-frontend`).
7. **Automated Docker Compose Deployment**.
8. **Automated Smoke Tests** against `/actuator/health`, `/health`, and `:3000`.
9. **JMeter Smoke Test Execution & Artifact Archiving**.
