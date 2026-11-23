FROM coturn/coturn

USER root

RUN apt-get update && apt-get install -y gettext-base curl openssl \
    && mkdir -p /etc/coturn/certs

COPY ./config/turnserver.conf.template /etc/coturn/turnserver.conf.template
COPY ./tools/entrypoint.sh /entrypoint.sh

RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]