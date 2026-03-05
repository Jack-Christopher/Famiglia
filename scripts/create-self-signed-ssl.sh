#!/bin/bash
set -euo pipefail
SSL_DIR="${1:-./ssl-certs}"
mkdir -p "$SSL_DIR"
openssl genrsa -out "$SSL_DIR/privkey.pem" 2048
openssl req -new -x509 -key "$SSL_DIR/privkey.pem" -out "$SSL_DIR/fullchain.pem" -days 365 -subj "/CN=localhost"
chmod 644 "$SSL_DIR/fullchain.pem"
chmod 600 "$SSL_DIR/privkey.pem"
echo "Certificados SSL creados en $SSL_DIR"
