# CloudFront + S3 + EC2 MERN Feedback App (Simple, No Nginx)

Minimal MERN "Contact / Feedback Form" project focused on learning **Amazon CloudFront** without Docker or Nginx.

## Architecture

```
Browser (HTTPS)
   │
   ▼
Amazon CloudFront (Single Domain, HTTPS Redirect, Compression, Security Headers Function)
   ├── Default (*) ──► Private S3 Bucket via OAC (React + Vite SPA)
   └── /api/*      ──► EC2 Public DNS :5000 (SG: CloudFront Prefix List only)
                          └── Express + PM2 (0.0.0.0:5000, checks X-Origin-Verify) ──► MongoDB Atlas (M0)
```

## Structure

```
cloudfront/
├── client/                              # React + Vite SPA (App.jsx + App.css)
├── server/                              # Single-file Express API (index.js)
├── deploy/
│   ├── ec2-setup.sh                     # Ubuntu EC2 setup (apt, git, Node 20, PM2)
│   ├── ecosystem.config.js              # PM2 config
│   ├── cloudfront-security-headers-fn.js# Optional CloudFront Function
│   ├── iam-oidc-policy.json             # Minimum IAM permissions for GitHub OIDC
│   └── iam-oidc-trust-policy.json       # GitHub OIDC trust policy
└── .github/workflows/
    ├── ci.yml                           # PR lint + build checks
    ├── deploy-frontend.yml              # Build -> S3 sync -> invalidate /index.html
    └── deploy-backend.yml               # SSH -> git pull -> npm ci --omit=dev -> pm2 reload
```

## Local Run

```bash
# Terminal 1 (Backend)
cd server && cp .env.example .env   # add MONGODB_URI; leave ORIGIN_VERIFY_SECRET empty locally
npm install && npm run dev

# Terminal 2 (Frontend)
cd client && npm install && npm run dev
```

## GitHub Secrets & Variables

- **Secrets:** `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `CLOUDFRONT_DISTRIBUTION_ID`, `EC2_HOST`, `EC2_SSH_KEY`
- **Variables:** `AWS_REGION` (`us-east-1`), `S3_BUCKET_NAME`, `EC2_USER` (`ubuntu`), `VITE_API_BASE_URL` (leave empty)
