#!/usr/bin/env bash
set -euo pipefail

if [[ $# -gt 1 ]]; then
    echo "Usage: $0 [keys-directory]" >&2
    exit 1
fi

if ! command -v openssl >/dev/null 2>&1; then
    echo "OpenSSL is required to generate JWT keys. Install it and run make keys again." >&2
    exit 1
fi

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
key_dir="${1:-$script_dir/../backend/Auth-Service/Keys}"
private_key="$key_dir/private.pem"
public_key="$key_dir/public.pem"

umask 077
mkdir -p "$key_dir"
temp_dir="$(mktemp -d "$key_dir/.jwt-keys.XXXXXX")"
trap 'rm -rf -- "$temp_dir"' EXIT

if [[ ! -e "$private_key" ]]; then
    if [[ -e "$public_key" ]]; then
        echo "JWT private.pem is missing. Restore it, or remove public.pem to generate a new pair." >&2
        exit 1
    fi

    openssl genrsa -out "$temp_dir/private.pem" 3072
    openssl pkey -in "$temp_dir/private.pem" -pubout -out "$temp_dir/public.pem"
    chmod 600 "$temp_dir/private.pem"
    chmod 644 "$temp_dir/public.pem"
    mv -- "$temp_dir/private.pem" "$private_key"
    mv -- "$temp_dir/public.pem" "$public_key"
    echo "Created a new JWT key pair in $key_dir."
    exit 0
fi

openssl pkey -in "$private_key" -passin pass: -pubout -out "$temp_dir/public.pem"

if [[ -e "$public_key" ]]; then
    openssl pkey -pubin -in "$public_key" -outform DER -out "$temp_dir/existing-public.der"
    openssl pkey -pubin -in "$temp_dir/public.pem" -outform DER -out "$temp_dir/expected-public.der"
    if ! cmp -s "$temp_dir/existing-public.der" "$temp_dir/expected-public.der"; then
        echo "JWT public.pem does not match private.pem. Restore the matching pair, or remove public.pem and retry." >&2
        exit 1
    fi
else
    chmod 644 "$temp_dir/public.pem"
    mv -- "$temp_dir/public.pem" "$public_key"
    echo "Recovered JWT public.pem from the existing private key."
fi

chmod 600 "$private_key"
echo "Keeping the existing JWT key pair in $key_dir."
