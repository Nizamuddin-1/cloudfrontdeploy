module.exports = {
  apps: [
    {
      name: 'feedback-api',
      cwd: '/home/ubuntu/app/server',
      script: 'index.js',
      instances: 1,
      autorestart: true,
      env: { NODE_ENV: 'production', PORT: 5000 },
    },
  ],
};
