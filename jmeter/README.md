# Apache JMeter Load & Performance Testing

This directory contains automated JMeter test plans to benchmark the Railway Reservation System under varying concurrent workloads.

## Test Plan: `railway_load_test.jmx`

### Covered Scenarios:
1. **Train Search:** `GET /api/trains/search?source=Pune&destination=Mumbai`
2. **Train Availability Check:** `GET /api/trains/1/availability`
3. **Reservation Creation:** `POST /api/reservations` (payload: `{"trainId":1, "passengerName":"JMeter Tester", "seatClass":"AC"}`)
4. **Reservation Lookup:** `GET /api/reservations/{code}`
5. **AI Travel Assistant Query:** `POST /assistant` on AI service (port 8000)

## How to Run Load Tests

### 1. Smoke Test (5 concurrent threads, 10s ramp-up)
```bash
jmeter -n -t jmeter/railway_load_test.jmx -l results/smoke_results.jtl -e -o results/smoke_report
```

### 2. High Concurrency Stress Test (Overriding CLI variables)
```bash
jmeter -n -t jmeter/railway_load_test.jmx \
  -JHOST=localhost \
  -JPORT=8085 \
  -JAI_PORT=8000 \
  -JTHREADS=50 \
  -JRAMPUP=30 \
  -l results/stress_results.jtl \
  -e -o results/stress_report
```

## Metrics to Observe in Prometheus & Grafana during Load Tests:
- `http_server_requests_seconds_count` (Throughput in req/sec)
- `http_server_requests_seconds_max` (Latency spike detection)
- `jvm_memory_used_bytes{area="heap"}` (GC pressure & heap saturation)
- `hikaricp_connections_active` (Database connection pool saturation)

