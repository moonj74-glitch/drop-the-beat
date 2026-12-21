const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 30000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:8137',
    headless: true
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }]
});
