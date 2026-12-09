# Image Processor

A full‑stack application that receives image uploads, queues them for processing, and streams real‑time status updates to a browser dashboard.

The project is split into three services:

* **frontend** – React SPA that lets a user upload images, view the job queue and live metrics.
* **backend** – Express server exposing a REST API and a WebSocket endpoint; it stores job metadata in memory and pushes status updates to the worker.
* **worker** – Node process that consumes jobs from RabbitMQ, resizes the image with Sharp, and publishes the result and status back to RabbitMQ.

All three services communicate through **RabbitMQ** and the backend keeps the WebSocket connection alive for the UI.

## Architecture diagram

```mermaid
graph LR
  FE(Frontend) -->|REST| BE(Backend)
  FE -->|WS| BE
  BE -->|Queue| MQ(RabbitMQ)
  MQ -->|Queue| WORKER(Worker)
  WORKER -->|Status Queue| MQ
  BE -->|WS| FE
```

## Tech stack

* **Node.js v20+** – Express, Socket.io, Sharp, amqplib
* **React 19 + TypeScript** – Vite build, functional components and hooks, Vitest
* **Docker & Docker‑Compose** – easy local dev
* **RabbitMQ** – message broker

## Prerequisites

* Docker & Docker‑Compose
* Node.js 20+ (if you want to run services manually)

## Getting started locally

```bash
# clone the repo
# (you are already in the repo)

# start everything with Docker Compose
$ docker compose up -d
```

The compose file starts:

| Service | Port |
|---------|------|
| **frontend** | 3000 |
| **backend**  | 3001 |
| **worker**   | – (no public port) |
| **rabbitmq** | 5672 |

Once the containers are running you can open the UI in a browser:

```
http://localhost:3000
```

The UI will automatically connect to the backend and WebSocket server.

## Manual startup (without Docker)

The services are small enough to run locally. Use separate terminals.

```bash
# 1. RabbitMQ (use Docker or a local install)
$ docker run -d --name rabbitmq -p 5672:5672 rabbitmq:3-management

# 2. Backend
$ cd backend
$ npm ci
$ npm run dev
# default port 3001

# 3. Worker
$ cd worker
$ npm ci
$ npm run start

# 4. Frontend
$ cd frontend
$ npm ci
$ npm run dev
# default port 3000
```

Environment variables are expected in a `.env` file in each service directory.

| Variable | Description | Default |
|----------|-------------|---------|
| `RABBITMQ_URL` | RabbitMQ connection string | `amqp://localhost:5672` |
| `VITE_API_URL` | Backend API URL (frontend, read at build time) | `http://localhost:3001/api` |
| `VITE_WS_URL` | WebSocket URL (frontend, read at build time) | `http://localhost:3001` |

## API Endpoints

```
GET    /api/images             – List recent uploads
POST   /api/images/upload      – Upload an image (multipart/form‑data)
GET    /api/jobs               – List all jobs
GET    /api/jobs/:id           – Get job details
DELETE /api/jobs/:id           – Delete a job
GET    /api/metrics            – Current system metrics
```

All responses are JSON. For upload, the request body must contain a base64 encoded image in the field `imageData` and the original filename.

## WebSocket events

| Event            | Payload | Description |
|------------------|---------|-------------|
| `job_status_update` | `{ jobId, status, progress, timestamp, metadata }` | Sent for every status change (queued, processing, completed, failed). |
| `metrics_update` | `{ queueSize, activeWorkers, processedToday, totalProcessed, averageProcessingTime, totalErrors }` | Sent periodically after each job status update. |
| `system_notification` | `{ message, type, timestamp }` | General notifications from the backend. |

The frontend subscribes to these events to update the UI in real time.

## Architecture details

* **Image processing** – The worker uses **Sharp** to resize an image to 800×600 while keeping the aspect ratio and encodes it as JPEG (80 % quality). Metadata such as original size, processed size, compression ratio and processing time are recorded.
* **Job persistence** – The backend keeps job metadata in an in‑memory `Map`. It exposes CRUD via the API and emits updates through WebSocket.
* **Message flow** – When a job is created, the backend publishes a `process` message to the `image_queue`. The worker consumes it, processes the image, then publishes status updates to the `status_queue`. The backend consumes status updates, updates its in‑memory store, and forwards the data to connected WebSocket clients.
* **Metrics** – The backend aggregates basic metrics (queue size, active workers, completed jobs, errors, average processing time). These are sent to the UI and can be extended to a monitoring dashboard.

## Testing

The project ships with Jest tests for the worker image processor and the backend job service.

```bash
# run all tests
$ cd backend
$ npm test
```

Feel free to add more unit or integration tests as the project grows.

## Deployment

The Docker Compose file is production ready. For a cloud deployment:

1. Build the images: `docker compose build`
2. Push to your registry (Docker Hub, ECR, etc.)
3. Deploy the stack on a VM, ECS, or any platform that supports Docker Compose.

The only external dependency is RabbitMQ, which can be provisioned as a managed service.
