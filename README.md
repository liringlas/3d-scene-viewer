# 3D Scene Viewer

A browser-based 3D model viewer built with Next.js, React Three Fiber, and Mantine UI.

## Prerequisites

- Node.js 18+
- npm

## Development

```bash
# Install dependencies
npm install

# Start dev server (http://localhost:3000)
npm run dev
```

Or via Makefile:

```bash
make install
make dev
```

## Build & Run

```bash
npm run build
npm start
```

Or:

```bash
make build
make start
```

## Docker

```bash
# Build and start
docker compose up --build -d

# View logs
docker compose logs -f

# Stop
docker compose down
```

Or via Makefile:

```bash
make docker-build
make docker-up
make docker-down
make docker-restart   # rebuild + restart
make logs
```

## All Makefile Commands

```bash
make help
```
