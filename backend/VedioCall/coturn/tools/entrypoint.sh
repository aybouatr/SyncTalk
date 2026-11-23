#!/bin/bash
set -e

: "${TURN_EXTERNAL_IP:?TURN_EXTERNAL_IP is not set}"
: "${TURN_USER:?TURN_USER is not set}"
: "${TURN_PASSWORD:?TURN_PASSWORD is not set}"

mkdir -p /etc/coturn/certs

openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout "${TURN_PKEY}" \
    -out "${TURN_CERT}" \
    -subj "/CN=${TURN_EXTERNAL_IP}" \
    -addext "subjectAltName=IP:${TURN_EXTERNAL_IP}"

chmod 644 "${TURN_CERT}" "${TURN_PKEY}"

envsubst '${TURN_EXTERNAL_IP} ${TURN_LISTENING_PORT} ${TURN_TLS_LISTENING_PORT} ${TURN_REALM} ${TURN_MIN_PORT} ${TURN_MAX_PORT} ${TURN_USER} ${TURN_PASSWORD} ${TURN_CERT} ${TURN_PKEY}' \
    < /etc/coturn/turnserver.conf.template \
    > /etc/coturn/turnserver.conf

exec turnserver -c /etc/coturn/turnserver.conf