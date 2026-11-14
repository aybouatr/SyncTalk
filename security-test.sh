#!/usr/bin/env bash

BASE="https://www.pulsecovery.com"
URL="$BASE/en"

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

echo "========================================"
echo "       BLACK BOX SECURITY TEST"
echo "========================================"
echo "Target: $URL"
echo "Testing without source code"
echo "========================================"

# ========================================
# 1. HTTPS
# ========================================

echo
echo "[1] HTTPS AND TLS"

curl -sS --max-time 15 \
    -D "$TMP/https_headers" \
    -o /dev/null \
    -w "HTTP Status: %{http_code}\nTLS Verification: %{ssl_verify_result}\n" \
    "$URL"

# ========================================
# 2. HTTP REDIRECTION
# ========================================

echo
echo "[2] HTTP TO HTTPS REDIRECTION"

curl -sS --max-time 15 \
    -o /dev/null \
    -w "HTTP Status: %{http_code}\nRedirect: %{redirect_url}\n" \
    "http://www.pulsecovery.com/en"

# ========================================
# 3. SECURITY HEADERS
# ========================================

echo
echo "[3] SECURITY HEADERS"

check_header() {

    HEADER="$1"

    if grep -iq "^${HEADER}:" "$TMP/https_headers"; then
        echo "[FOUND] $HEADER"
    else
        echo "[MISSING] $HEADER"
    fi
}

check_header "Strict-Transport-Security"
check_header "Content-Security-Policy"
check_header "X-Content-Type-Options"
check_header "Referrer-Policy"
check_header "Permissions-Policy"
check_header "X-Frame-Options"

# ========================================
# 4. SERVER INFORMATION
# ========================================

echo
echo "[4] SERVER INFORMATION"

grep -iE \
'^(server|x-powered-by|x-aspnet-version|x-nextjs-cache|x-opennext):' \
"$TMP/https_headers" || true

# ========================================
# 5. CORS
# ========================================

echo
echo "[5] CORS CONFIGURATION"

curl -sS --max-time 15 \
    -D "$TMP/cors_headers" \
    -o /dev/null \
    -H "Origin: https://example.invalid" \
    "$URL"

if grep -iq '^access-control-allow-origin:' "$TMP/cors_headers"; then

    grep -iE \
    '^(access-control-allow-origin|access-control-allow-credentials):' \
    "$TMP/cors_headers"

    echo "[CHECK] Review whether this origin is intentionally allowed."

else

    echo "[INFO] No Access-Control-Allow-Origin header found."

fi

# ========================================
# 6. COOKIE SECURITY
# ========================================

echo
echo "[6] COOKIE SECURITY"

if grep -iq '^set-cookie:' "$TMP/https_headers"; then

    while IFS= read -r COOKIE; do

        NAME=$(echo "$COOKIE" |
            sed -E 's/^[^:]+:[[:space:]]*([^=]+)=.*/\1/')

        echo "Cookie: $NAME"

        echo "$COOKIE" | grep -qiE '(^|;)[[:space:]]*Secure([;[:space:]]|$)' \
            && echo "  [FOUND] Secure" \
            || echo "  [CHECK] Secure missing"

        echo "$COOKIE" | grep -qiE '(^|;)[[:space:]]*HttpOnly([;[:space:]]|$)' \
            && echo "  [FOUND] HttpOnly" \
            || echo "  [CHECK] HttpOnly missing"

        echo "$COOKIE" | grep -qi 'SameSite=' \
            && echo "  [FOUND] SameSite" \
            || echo "  [CHECK] SameSite missing"

    done < <(grep -i '^set-cookie:' "$TMP/https_headers")

else

    echo "[INFO] No cookies returned by the homepage."

fi

# ========================================
# 7. ADMIN PAGE ACCESS
# ========================================

echo
echo "[7] PUBLIC ADMIN PAGE RESPONSE"

ADMIN_STATUS=$(curl -sS --max-time 15 \
    -D "$TMP/admin_headers" \
    -o /dev/null \
    -w "%{http_code}" \
    "$BASE/admin")

echo "Admin HTTP Status: $ADMIN_STATUS"

case "$ADMIN_STATUS" in

    401|403)
        echo "[INFO] Request was denied."
        ;;

    301|302|303|307|308)
        echo "[INFO] Redirect returned."
        grep -i '^location:' "$TMP/admin_headers" || true
        ;;

    200)
        echo "[CHECK] Admin route returned HTTP 200."
        echo "This may be a public login page."
        echo "HTTP 200 alone does not indicate unauthorized access."
        ;;

    404)
        echo "[INFO] Admin route was not found."
        ;;

    *)
        echo "[INFO] Review the response."
        ;;

esac

# ========================================
# 8. CACHE CONTROL
# ========================================

echo
echo "[8] CACHE CONTROL"

grep -i '^cache-control:' "$TMP/https_headers" ||
echo "[INFO] No Cache-Control header detected."

echo "[CHECK] Ensure private responses use suitable cache policies."

# ========================================
# 9. ERROR HANDLING
# ========================================

echo
echo "[9] ERROR RESPONSE"

ERROR_STATUS=$(curl -sS --max-time 15 \
    -o /dev/null \
    -w "%{http_code}" \
    "$BASE/en/blackbox-test-nonexistent-page-2026")

echo "Nonexistent page status: $ERROR_STATUS"

if [ "$ERROR_STATUS" = "404" ]; then
    echo "[PASS] Unknown page returned 404."
else
    echo "[CHECK] Review unexpected response."
fi

# ========================================
# 10. SECURITY CONTACT
# ========================================

echo
echo "[10] SECURITY.TXT"

SECURITY_STATUS=$(curl -sS --max-time 15 \
    -o /dev/null \
    -w "%{http_code}" \
    "$BASE/.well-known/security.txt")

echo "Security.txt status: $SECURITY_STATUS"

if [ "$SECURITY_STATUS" = "200" ]; then
    echo "[FOUND] Security contact file."
else
    echo "[INFO] No security contact file detected."
fi

echo
echo "========================================"
echo "        BLACK BOX TEST COMPLETED"
echo "========================================"

echo "These checks identify configuration issues."
echo "They do not prove the application is secure"
echo "or that a vulnerability is exploitable."
