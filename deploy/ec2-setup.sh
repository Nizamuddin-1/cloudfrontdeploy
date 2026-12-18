#!/usr/bin/env bash
set -euo pipefail

# EC2 bootstrap script for Ubuntu (t2.micro / t3.micro)
# Run as ubuntu: bash deploy/ec2-setup.sh

echo "==> Updating OS packages"
sudo apt-get update -y

echo "==> Installing git and curl"
sudo apt-get install -y git curl ca-certificates

echo "==> Installing Node.js 20 LTS"
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi

echo "==> Installing PM2 globally"
if ! command -v pm2 >/dev/null 2>&1; then
  sudo npm install -g pm2
fi

echo "==> Setup complete!"
echo "Next manual steps on EC2:"
echo "  1. Ensure EC2 Security Group allows Custom TCP 5000 ONLY from CloudFront Managed Prefix List"
echo "  2. Clone your repo to /home/ubuntu/app"
echo "  3. Copy /home/ubuntu/app/server/.env.example to /home/ubuntu/app/server/.env and fill values (including ORIGIN_VERIFY_SECRET)"
echo "  4. Install server deps: cd /home/ubuntu/app/server && npm ci --omit=dev"
echo "  5. Start PM2: pm2 start /home/ubuntu/app/deploy/ecosystem.config.js && pm2 save"
echo "  6. Enable PM2 on boot: run the command printed by 'pm2 startup systemd -u ubuntu --hp /home/ubuntu'"
