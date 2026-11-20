#!/bin/bash
set -e

# export PUBLIC_IP=$(curl -s ifconfig.me)

# envsubst < /etc/coturn/turnserver.conf.template > /etc/coturn/turnserver.conf

: "${TURN_EXTERNAL_IP:?TURN_EXTERNAL_IP is not set}"
: "${TURN_USER:?TURN_USER is not set}"
: "${TURN_PASSWORD:?TURN_PASSWORD is not set}"

envsubst '${TURN_EXTERNAL_IP} ${TURN_LISTENING_PORT} ${TURN_TLS_LISTENING_PORT} ${TURN_REALM} ${TURN_MIN_PORT} ${TURN_MAX_PORT} ${TURN_USER} ${TURN_PASSWORD} ${TURN_CERT} ${TURN_PKEY}' \
    < /etc/coturn/turnserver.conf.template \
    > /etc/coturn/turnserver.conf

exec turnserver -c /etc/coturn/turnserver.conf