module.exports = {
  apps: [
    {
      name: 'kathgolapi-tours',
      script: 'dist/server.js',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        APP_URL: 'https://www.kathgolapitoursandtravels.com',
        CORS_ORIGIN: 'https://www.kathgolapitoursandtravels.com,https://kathgolapitoursandtravels.com',
      },
    },
  ],
};
