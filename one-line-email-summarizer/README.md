# One-Line Email Summarizer – AI Powered Smart Email Digest System

## Quick start (Phase 1 scaffold)
```bash
cp .env.example .env      # fill in secrets
docker compose up --build
```
- Frontend: http://localhost:3000
- Backend health: http://localhost:8080/actuator/health
- AI service health: `docker compose exec ai-service curl localhost:8000/health`

## Layout
`backend/` Spring Boot · `ai-service/` FastAPI NLP · `frontend/` Bootstrap UI · `docs/` SE artifacts · `docker-compose.yml`

## Build phases
See docs/PHASES.md
