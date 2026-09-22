#!/bin/bash
set -e

export PUBLIC_IP=$(curl -s ifconfig.me)

envsubst < /etc/coturn/turnserver.conf.template > /etc/coturn/turnserver.conf

exec turnserver -c /etc/coturn/turnserver.conf