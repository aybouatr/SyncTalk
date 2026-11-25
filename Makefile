COMPOSE_FILE    = ./devops/docker/docker-compose.yml
DOCKER_ENV_FILE = ./.env
DOCKER_COMPOSE  = docker compose --env-file $(DOCKER_ENV_FILE) -f $(COMPOSE_FILE)

help:
	@echo "Available commands:"
	@echo "  make build    - Build images"
	@echo "  make up       - Start containers in the background"
	@echo "  make stop     - Stop containers (keep them)"
	@echo "  make down     - Stop and remove containers and network"
	@echo "  make restart  - Restart containers (no recreate)"
	@echo "  make logs     - Follow container logs"
	@echo "  make ps       - List running containers"
	@echo "  make ps-all   - List all containers"
	@echo "  make clean    - Same as down (remove containers)"
	@echo "  make fclean   - Remove containers, volumes and images (DELETES DATA)"
	@echo "  make re       - Rebuild changed images and restart (keeps volumes)"

build:
	$(DOCKER_COMPOSE) build

up:
	$(DOCKER_COMPOSE) up -d

stop:
	$(DOCKER_COMPOSE) stop

down:
	$(DOCKER_COMPOSE) down

restart:
	$(DOCKER_COMPOSE) restart

logs:
	$(DOCKER_COMPOSE) logs -f

ps:
	$(DOCKER_COMPOSE) ps

ps-all:
	$(DOCKER_COMPOSE) ps -a

clean: down

fclean:
	$(DOCKER_COMPOSE) down -v --rmi all

re: down
	$(DOCKER_COMPOSE) build
	$(DOCKER_COMPOSE) up -d

.PHONY: help build up stop down restart logs ps ps-all clean fclean re