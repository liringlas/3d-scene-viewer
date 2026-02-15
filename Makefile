.PHONY: install dev build start lint clean docker-build docker-up docker-down docker-restart logs

# ──────────────────────────────────────
# Development
# ──────────────────────────────────────

## Install dependencies
install:
	npm install

## Start dev server (http://localhost:3000)
dev:
	npm run dev

## Run linter
lint:
	npm run lint

## Run TypeScript type-check (no emit)
typecheck:
	npx tsc --noEmit

# ──────────────────────────────────────
# Production
# ──────────────────────────────────────

## Build for production
build:
	npm run build

## Start production server (requires build first)
start:
	npm run start

# ──────────────────────────────────────
# Docker
# ──────────────────────────────────────

## Build Docker image
docker-build:
	docker compose build

## Start container in background
docker-up:
	docker compose up -d

## Stop container
docker-down:
	docker compose down

## Rebuild and restart container
docker-restart: docker-down docker-build docker-up

## Show container logs
logs:
	docker compose logs -f

# ──────────────────────────────────────
# Cleanup
# ──────────────────────────────────────

## Remove build artifacts and node_modules
clean:
	rm -rf .next node_modules

## Remove build artifacts only
clean-build:
	rm -rf .next

# ──────────────────────────────────────
# Help
# ──────────────────────────────────────

## Show this help
help:
	@echo ""
	@echo "  3D Scene Viewer"
	@echo "  ════════════════════════════════"
	@echo ""
	@echo "  make install          Install dependencies"
	@echo "  make dev              Start dev server"
	@echo "  make build            Production build"
	@echo "  make start            Start production server"
	@echo "  make lint             Run ESLint"
	@echo "  make typecheck        Run TypeScript type-check"
	@echo ""
	@echo "  make docker-build     Build Docker image"
	@echo "  make docker-up        Start container"
	@echo "  make docker-down      Stop container"
	@echo "  make docker-restart   Rebuild & restart"
	@echo "  make logs             Show container logs"
	@echo ""
	@echo "  make clean            Remove .next + node_modules"
	@echo "  make clean-build      Remove .next only"
	@echo ""
