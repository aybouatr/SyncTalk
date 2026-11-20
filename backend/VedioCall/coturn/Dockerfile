FROM coturn/coturn

USER root

RUN apt-get update && apt-get install -y gettext-base curl openssl \
    && mkdir -p /etc/coturn/certs \
    && openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
       -keyout /etc/coturn/certs/privkey.pem \
       -out /etc/coturn/certs/fullchain.pem \
       -subj "/CN=localhost" \
       -addext "subjectAltName=DNS:localhost,IP:127.0.0.1" \
    && chmod 644 /etc/coturn/certs/*.pem

COPY ./config/turnserver.conf.template /etc/coturn/turnserver.conf.template
COPY ./tools/entrypoint.sh .
RUN chmod +x entrypoint.sh

ENTRYPOINT ["./entrypoint.sh"]