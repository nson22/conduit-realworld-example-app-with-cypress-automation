import { faker } from "@faker-js/faker";

describe("Register Feature", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it("Verify if new user can be registeres", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ PASSWORD }) => {
      cy.getByDataCy("signup").click();
      cy.getByDataCy("usernameInput").type(faker.person.firstName("generic"));
      cy.getByDataCy("emailInput").type(faker.internet.email());
      cy.getByDataCy("passwordInput").type(PASSWORD);
      cy.getByDataCy("signupButton").click();
      cy.get(".article-preview").should("have.text", "Articles not available.");
    });
  });

  it("Verify if user is already registered for sign up", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
      cy.getByDataCy("signup").click();
      cy.getByDataCy("usernameInput").type(faker.person.firstName("generic"));
      cy.getByDataCy("emailInput").type(EMAIL);
      cy.getByDataCy("passwordInput").type(PASSWORD);
      cy.getByDataCy("signupButton").click();
      cy.getByDataCy("errorMessages").should(
        "have.text",
        "Email already exists.. try logging in",
      );
    });
  });

  it("Verify rejects sign up  with empty username", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
      cy.getByDataCy("signup").click();
      cy.getByDataCy("emailInput").type(EMAIL);
      cy.getByDataCy("passwordInput").type(PASSWORD);
      cy.getByDataCy("signupButton").click();
      cy.getByDataCy("usernameInput")
        .invoke("prop", "validationMessage")
        .should("be.a", "string")
        .and("not.be.empty");
    });
  });

  it("Verify rejects sign up  with empty email", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ PASSWORD }) => {
      cy.getByDataCy("signup").click();
      cy.getByDataCy("usernameInput").type(faker.person.firstName("generic"));
      cy.getByDataCy("passwordInput").type(PASSWORD);
      cy.getByDataCy("signupButton").click();
      cy.getByDataCy("emailInput")
        .invoke("prop", "validationMessage")
        .should("be.a", "string")
        .and("not.be.empty");
    });
  });

  it("Verify rejects sign up  with empty password", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL }) => {
      cy.getByDataCy("signup").click();
      cy.getByDataCy("usernameInput").type(faker.person.firstName("generic"));
      cy.getByDataCy("emailInput").type(EMAIL);
      cy.getByDataCy("signupButton").click();
      cy.getByDataCy("passwordInput")
        .invoke("prop", "validationMessage")
        .should("be.a", "string")
        .and("not.be.empty");
    });
  });
});
