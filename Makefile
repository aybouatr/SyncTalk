RED = \033[0;31m
GREEN = \033[0;32m
RESET = \033[0m

COMPOSE_FILE = ./devops/docker/docker-compose.yml
DOCKER_ENV_FILE = ./.env
DOCKER_COMPOSE = docker compose --env-file $(DOCKER_ENV_FILE) -f $(COMPOSE_FILE)

help:
	@echo "Available commands:"
	@echo "  make build   - Build or rebuild services"
	@echo "  make up      - Start containers in the background"
	@echo "  make down    - Stop and remove containers"
	@echo "  make restart - Restart all containers"
	@echo "  make logs    - Tail container logs"
	@echo "  make ps      - List running containers"
	@echo "  make ps-all  - List all containers"
	@echo "  make clean   - Stop and remove project containers/volumes"
	@echo "  make re      - Clean, rebuild, and start containers"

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

ps-all:
	$(DOCKER_COMPOSE) ps -a

clean:
	@containers="$$(docker ps -a -q)"; \
	if [ -n "$$containers" ]; then docker rm -f $$containers; fi
#	@docker network rm $$(docker network ls -q) || true  
	@docker rmi -f $$(docker images -a -q) || true
# 	@$(DOCKER_COMPOSE) down -v

re: clean down build  up

.PHONY: help build up down dev dev-down restart logs ps shell clean
