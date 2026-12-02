import { defineConfig } from "cypress";

module.exports = defineConfig({
  viewportWidth: 1920,
  viewportHeight: 1080,
  e2e: {
    watchForFileChanges: false,
    env: {
      hideCredentials: true,
      requestMode: true,
      USERNAME: process.env.USERNAME || "testuser",
      EMAIL: process.env.EMAIL || "testuser@example.com",
      PASSWORD: process.env.PASSWORD || "password123",
    },
    baseUrl: "http://localhost:3001/",
    specPattern: [
      "cypress/e2e/**/*.cy.{js,jsx,ts,tsx}",
      "cypress/api/**/*.cy.{js,jsx,ts,tsx}",
    ],
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
    expose: {
      requestMode: true,
      hideCredentials: true,
    },
  },
});
