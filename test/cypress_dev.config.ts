import { defineConfig } from "cypress";
import { config as loadEnv } from "dotenv";
import { resolve } from "node:path";

// Test users are read from the .env file at the repository root
loadEnv({ path: resolve(__dirname, "../.env"), quiet: true });

module.exports = defineConfig({
  viewportWidth: 1920,
  viewportHeight: 1080,
  e2e: {
    watchForFileChanges: false,
    env: {
      hideCredentials: true,
      requestMode: true,
      USERNAME: process.env.DEV_TEST_USERNAME || "testuser",
      EMAIL: process.env.DEV_TEST_EMAIL || "testuser@example.com",
      PASSWORD: process.env.DEV_TEST_PASSWORD || "password123",
    },
    baseUrl: "http://localhost:3000/",
    specPattern: [
      "cypress/e2e/**/*.cy.{js,jsx,ts,tsx}",
      "cypress/api/**/*.cy.{js,jsx,ts,tsx}",
    ],
    expose: {
      requestMode: true,
      hideCredentials: true,
    },
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
  },
});
