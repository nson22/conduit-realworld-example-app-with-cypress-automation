import { defineConfig } from "cypress";

module.exports = defineConfig({
  env: {
    emailDefault: "email@email.com",
    passwordDefault: "123456",
    nameDefault: "test",
  },
  reporter: "cypress-mochawesome-reporter",
  reporterOptions: {
    charts: true,
    reportPageTitle: "Conduit-automation-tests",
    embeddedScreenshots: true,
    inlineAssets: true,
    saveAllAttempts: false,
  },
  e2e: {
    baseUrl: "https://conduit-realworld-example-app.fly.dev/",
    specPattern: [
      "cypress/e2e/**/*.cy.{js,jsx,ts,tsx}",
      "cypress/api/**/*.cy.{js,jsx,ts,tsx}",
    ],
    setupNodeEvents(on, config) {
      require("cypress-mochawesome-reporter/plugin")(on);
    },
    expose: {
      requestMode: true,
      hideCredentials: true,
    },
  },
});
