import { faker } from "@faker-js/faker";

describe("Funcionalidade de Cadastro", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it("Verificar se um novo usuário consegue se cadastrar", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ PASSWORD }) => {
      cy.getElement("signup").click();
      cy.getElement("usernameInput").type(faker.person.firstName("generic"));
      cy.getElement("emailInput").type(faker.internet.email());
      cy.getElement("passwordInput").type(PASSWORD);
      cy.getElement("signupButton").click();
      cy.getElement("feedTab").should("exist").and("have.class", "active");
    });
  });

  it("Verificar se o cadastro é rejeitado quando o usuário já está cadastrado", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
      cy.getElement("signup").click();
      cy.getElement("usernameInput").type(faker.person.firstName("generic"));
      cy.getElement("emailInput").type(EMAIL);
      cy.getElement("passwordInput").type(PASSWORD);
      cy.getElement("signupButton").click();
      cy.getElement("errorMessages").should(
        "have.text",
        "Email already exists.. try logging in",
      );
    });
  });

  it("Verificar se o cadastro é rejeitado com username vazio", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
      cy.getElement("signup").click();
      cy.getElement("emailInput").type(EMAIL);
      cy.getElement("passwordInput").type(PASSWORD);
      cy.getElement("signupButton").click();
      cy.getElement("usernameInput")
        .invoke("prop", "validationMessage")
        .should("be.a", "string")
        .and("not.be.empty");
    });
  });

  it("Verificar se o cadastro é rejeitado com email vazio", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ PASSWORD }) => {
      cy.getElement("signup").click();
      cy.getElement("usernameInput").type(faker.person.firstName("generic"));
      cy.getElement("passwordInput").type(PASSWORD);
      cy.getElement("signupButton").click();
      cy.getElement("emailInput")
        .invoke("prop", "validationMessage")
        .should("be.a", "string")
        .and("not.be.empty");
    });
  });

  it("Verificar se o cadastro é rejeitado com senha vazia", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL }) => {
      cy.getElement("signup").click();
      cy.getElement("usernameInput").type(faker.person.firstName("generic"));
      cy.getElement("emailInput").type(EMAIL);
      cy.getElement("signupButton").click();
      cy.getElement("passwordInput")
        .invoke("prop", "validationMessage")
        .should("be.a", "string")
        .and("not.be.empty");
    });
  });
});
