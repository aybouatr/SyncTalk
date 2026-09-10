COMPOSE_FILE = ./devops/docker/docker-compose.yml
DOCKER_COMPOSE = docker compose -f $(COMPOSE_FILE)

help:
	@echo "Available commands:"
	@echo "  make build   - Build or rebuild services"
	@echo "  make up      - Start containers in the background"
	@echo "  make down    - Stop and remove containers"
	@echo "  make restart - Restart all containers"
	@echo "  make logs    - Tail container logs"
	@echo "  make ps      - List running containers"
	@echo "  make shell   - Jump into the app container shell"
	@echo "  make clean   - Remove unused Docker data"

build:
	$(DOCKER_COMPOSE) build

up:
	$(DOCKER_COMPOSE) up -d

down:
	$(DOCKER_COMPOSE) down

restart:down up

logs: 
	$(DOCKER_COMPOSE) logs -f

ps:
	$(DOCKER_COMPOSE) ps

shell:
	@services=$$(docker compose ps --services --filter "status=running"); \
	echo "Running services:"; \
	i=1; \
	for service in $$services; do \
		echo "$$i) $$service"; \
		i=$$((i + 1)); \
	done; \
	read -p "Choose a service: " choice; \
	service=$$(echo "$$services" | sed -n "$${choice}p"); \
	if [ -z "$$service" ]; then \
		echo "Invalid choice"; \
		exit 1; \
	fi; \
	echo "Entering $$service..."; \
	docker compose exec "$$service" bash

clean:
	docker system prune -f
	docker volume prune -f

.PHONY: help build up down restart logs ps shell clean