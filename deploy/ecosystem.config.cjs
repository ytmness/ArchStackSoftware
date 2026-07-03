module.exports = {
  apps: [
    {
      name: "archstack",
      cwd: "/var/www/archstacksoftware",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3052",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 3052,
        NEXT_TELEMETRY_DISABLED: "1",
      },
    },
  ],
};
