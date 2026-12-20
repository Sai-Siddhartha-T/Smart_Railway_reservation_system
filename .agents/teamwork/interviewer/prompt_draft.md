Develop a responsive railway reservation web application with an AI-powered travel assistant as a complete end-to-end showcase runnable locally via Docker Compose, backed by a Java Spring Boot REST API and a Python AI microservice, with automated CI/CD, performance testing, and real-time observability.

Working directory: c:\Users\siddh\.gemini\antigravity\scratch\railway_reservation
Integrity mode: development

## Requirements

### R1. Full-Stack Railway Reservation Application
Build a responsive Next.js frontend and a Java 25 Spring Boot REST API with PostgreSQL storage. The frontend provides a homepage, train search, availability checking, reservation creation, confirmation page with unique reference, booking history, cancellation, and reservation lookup. The backend enforces transactional booking with overbooking prevention, seat inventory consistency, and serves as the source of truth for availability, fares, and booking state.

### R2. AI Travel Assistant Microservice
Build an independent Python FastAPI microservice utilizing LangChain and ChatGroq for natural-language travel inquiries, train search, and availability checks via controlled Spring Boot REST API tools. The assistant uses backend responses as the source of truth, never fabricates records, requires explicit user confirmation before booking or cancellation actions, handles provider failures and rate limits gracefully, and remains optional so core reservation functions continue working if Groq is unavailable.

### R3. Containerization and Local Deployment
Create multi-stage Dockerfiles for the frontend, backend, and AI service, along with a Docker Compose configuration orchestrating the frontend, backend, AI service, PostgreSQL, Prometheus, Grafana, Node Exporter, and cAdvisor with persistent volumes, health checks, service dependencies, internal network isolation, and environment variable configuration.

### R4. Observability and Monitoring Pipeline
Instrument the Spring Boot application (via Actuator and Micrometer) and the Python AI service to export Prometheus metrics. Configure Prometheus scrape targets and provisioning of reproducible Grafana dashboards covering application performance (request rates, latency percentiles, error rates), JVM and database metrics, container and host infrastructure metrics, AI service metrics, and load-test analysis.

### R5. CI/CD Pipeline and Performance Testing
Create a repository Jenkinsfile implementing checkout, validation, build, unit testing, Docker image creation, deployment, health checks, smoke tests, and JMeter execution. Provide Apache JMeter test plans covering train search, availability, reservation creation, contention, and AI requests across smoke, baseline, load, stress, and contention scenarios, with a documented bottleneck analysis methodology correlating JMeter metrics with Prometheus and Grafana observations.

## Acceptance Criteria

### Core Functionality & Reliability
- [ ] Frontend builds without TypeScript or lint errors and provides working UI flows for train search, availability display, booking creation, confirmation, history, cancellation, and AI assistant interaction.
- [ ] Backend compiles cleanly with Maven, passes all automated tests, and successfully executes transactional booking and cancellation against PostgreSQL.
- [ ] Concurrent reservation requests for limited seat inventory do not result in overbooking.
- [ ] AI microservice passes unit tests with mocked Groq responses, rejects unconfirmed booking actions, and core booking functions remain operational if the AI service or Groq API is offline.

### Deployment & CI/CD
- [ ] Multi-stage Dockerfiles build successfully for frontend, backend, and AI service.
- [ ] `docker compose up --build -d` starts all services (frontend, backend, AI service, PostgreSQL, Prometheus, Grafana) and passes all container health checks.
- [ ] Jenkinsfile validates syntax and defines stages for checkout, build/test, Docker packaging, deployment, health checks, and test reporting.

### Performance & Observability
- [ ] Prometheus actively scrapes metrics from the Spring Boot backend (`/actuator/prometheus`) and Python AI service.
- [ ] Grafana starts with pre-provisioned Prometheus data source and pre-configured dashboards visualizing application, JVM, infrastructure, and AI metrics.
- [ ] JMeter test plan runs in non-GUI mode and outputs JTL results / HTML reports for search, booking, contention, and AI scenarios.
- [ ] Performance bottleneck analysis methodology is documented with instructions for correlating JMeter latency and throughput with Prometheus/Grafana metrics.
