#!/bin/bash
set -e

: "${TURN_LISTENING_IP:?TURN_LISTENING_IP is not set}"
: "${TURN_USER:?TURN_USER is not set}"
: "${TURN_PASSWORD:?TURN_PASSWORD is not set}"

envsubst '${TURN_LISTENING_IP} ${TURN_LISTENING_PORT} ${TURN_REALM} ${TURN_MIN_PORT} ${TURN_MAX_PORT} ${TURN_USER} ${TURN_PASSWORD}' \
    < /etc/coturn/turnserver.conf.template \
    > /etc/coturn/turnserver.conf

exec turnserver -c /etc/coturn/turnserver.conf