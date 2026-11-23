RED = \033[0;31m
GREEN = \033[0;32m
RESET = \033[0m
 
COMPOSE_FILE = ./devops/docker/docker-compose.yml
DOCKER_ENV_FILE = ./.env
DOCKER_COMPOSE = docker compose --env-file $(DOCKER_ENV_FILE) -f $(COMPOSE_FILE)

help:
	@echo "Available commands:"
	@echo "  make keys    - Create missing JWT keys for this installation"
	@echo "  make build   - Build or rebuild services" 
	@echo "  make up      - Start containers in the background"
	@echo "  make down    - Stop and remove containers"
	@echo "  make restart - Restart all containers"
	@echo "  make logs    - Tail container logs"
	@echo "  make ps      - List running containers"
	@echo "  make ps-all  - List all containers"
	@echo "  make clean   - Stop and remove containers"
	@echo "  make fclean  - Stop, remove containers and volumes"
	@echo "  make re      - Stop, remove, build and start containers"

keys:
	@bash scripts/generate-jwt-keys.sh

build: keys
	$(DOCKER_COMPOSE) build

up: keys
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
	@$(DOCKER_COMPOSE) stop
	@$(DOCKER_COMPOSE) rm -f

fclean:clean
	@$(DOCKER_COMPOSE) down -v --rmi all

re: clean down build  up

.PHONY: help keys build up down restart logs ps ps-all clean re fclean
