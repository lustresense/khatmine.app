#!/usr/bin/env bash
set -euo pipefail

echo "=== Khatmine 1-Server Security & Service Setup ==="

# 1. Create dedicated isolated user
if ! id "khatmine" &>/dev/null; then
    sudo useradd -r -s /bin/false -d /var/www/khatmine khatmine
    echo "Created non-root system user khatmine"
fi

# 2. Setup directory permissions
sudo mkdir -p /var/www/khatmine /etc/khatmine
sudo chown -R khatmine:khatmine /var/www/khatmine

# 3. Restrict env permissions (mode 600)
if [ -f /etc/khatmine/api.env ]; then
    sudo chown khatmine:khatmine /etc/khatmine/api.env
    sudo chmod 600 /etc/khatmine/api.env
fi

# 4. Install systemd service
if [ -f deploy/khatmine-api.service ]; then
    sudo cp deploy/khatmine-api.service /etc/systemd/system/khatmine-api.service
    sudo systemctl daemon-reload
    echo "Installed /etc/systemd/system/khatmine-api.service"
fi

echo "Server hardening configuration ready."
