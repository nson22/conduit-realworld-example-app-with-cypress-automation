import { defineConfig } from "cypress";
import { config as loadEnv } from "dotenv";
import { resolve } from "node:path";

// Test users are read from the .env file at the repository root
loadEnv({ path: resolve(__dirname, "../.env"), quiet: true });

module.exports = defineConfig({
  reporter: "cypress-mochawesome-reporter",
  reporterOptions: {
    charts: true,
    reportPageTitle: "Conduit-automation-tests",
    embeddedScreenshots: true,
    inlineAssets: true,
    saveAllAttempts: false,
  },
  e2e: {
    env: {
      hideCredentials: true,
      requestMode: true,
      USERNAME: process.env.PROD_TEST_USERNAME,
      EMAIL: process.env.PROD_TEST_EMAIL,
      PASSWORD: process.env.PROD_TEST_PASSWORD,
    },
    baseUrl: "https://conduit-realworld-example-app.fly.dev/",
    specPattern: [
      "cypress/e2e/**/*.cy.{js,jsx,ts,tsx}",
      "cypress/api/**/*.cy.{js,jsx,ts,tsx}",
    ],
    expose: {
      requestMode: true,
      hideCredentials: true,
    },
    setupNodeEvents(on, config) {
      require("cypress-mochawesome-reporter/plugin")(on);
    },
  },
});
