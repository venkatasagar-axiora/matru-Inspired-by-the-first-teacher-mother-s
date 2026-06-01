module.exports = {
  apps: [
    {
      name: "k12-api",
      cwd: "./apps/api",
      script: "dist/server.js",
      env: {
        NODE_ENV: "production"
      }
    }
  ]
};
