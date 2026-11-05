RED = \033[0;31m
GREEN = \033[0;32m
RESET = \033[0m

COMPOSE_FILE = ./devops/docker/docker-compose.yml
DOCKER_COMPOSE = docker compose -f $(COMPOSE_FILE)
DEV_COMPOSE_FILE = ./devops/docker/docker-compose.dev.yml
DOCKER_COMPOSE_DEV = $(DOCKER_COMPOSE) -f $(DEV_COMPOSE_FILE)

help:
	@echo "Available commands:"
	@echo "  make build   - Build or rebuild services"
	@echo "  make up      - Start containers in the background"
	@echo "  make dev     - Start in dev mode (frontend hot reload on :8080)"
	@echo "  make dev-down - Stop dev mode containers"
	@echo "  make down    - Stop and remove containers"
	@echo "  make restart - Restart all containers"
	@echo "  make logs    - Tail container logs"
	@echo "  make ps      - List running containers"
	@echo "  make shell   - Jump into an active container shell"
	@echo "  make clean   - Stop and remove project containers/volumes"
	@echo "  make fclean  - Deep clean system-wide unused docker resources"
	@echo "  make re      - Clean, rebuild, and start containers"

build:
	$(DOCKER_COMPOSE) build

up:
	$(DOCKER_COMPOSE) up

down:
	$(DOCKER_COMPOSE) down

dev:
	$(DOCKER_COMPOSE_DEV) up --build

dev-down:
	$(DOCKER_COMPOSE_DEV) down

restart:down up

logs: 
	$(DOCKER_COMPOSE) logs -f

ps:
	$(DOCKER_COMPOSE) ps

ps-all:
	$(DOCKER_COMPOSE) ps -a

shell:
	@services="$$( $(DOCKER_COMPOSE) ps --services --filter "status=running" )"; \
	if [ -z "$$services" ]; then \
		echo "$(RED)No services are running.$(RESET)"; \
		exit 0; \
	fi; \
	echo "$(GREEN)Running services:$(RESET)"; \
	i=1; \
	for service in $$services; do \
		echo "$$i) $$service"; \
		i=$$((i + 1)); \
	done; \
	read -p "Choose a service: " choice; \
	service="$$(echo "$$services" | sed -n "$${choice}p")"; \
	if [ -z "$$service" ]; then \
		echo "$(RED)Invalid choice.$(RESET)"; \
		exit 1; \
	fi; \
	echo "$(GREEN)Entering $$service...$(RESET)"; \
	$(DOCKER_COMPOSE) exec "$$service" sh

clean:
	@docker rm -f $$(docker ps -a -q) || true
# 	@docker network rm $$(docker network ls -q) || true 
	@docker rmi -f $$(docker images -a -q) || true
# 	@docker volume rm $$(docker volume ls -q) || true

fclean:clean
	@echo "WARNING: This will permanently delete all unused Docker containers, networks, images, and volumes!"
	@read -p "Are you sure you want to run this command (yes/no): " choice; \
	if [ "$$choice" = "yes" ]; then \
		docker system prune -f; \
		docker volume prune -f; \
	else \
		echo "Operation cancelled."; \
	fi

re: clean  build up

.PHONY: help build up down dev dev-down restart logs ps shell clean