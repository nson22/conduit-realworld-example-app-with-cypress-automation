describe("Funcionalidade de Login", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it("Verificar o login com sucesso usando credenciais válidas", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
      cy.getElement("login").click();
      cy.getElement("emailInput").type(EMAIL);
      cy.getElement("passwordInput").type(PASSWORD);
      cy.getElement("loginButton").click();
      cy.getElement("feedTab").should("exist").and("have.class", "active");
    });
  });

  it("Verificar se o login é rejeitado com credenciais inválidas", () => {
    cy.getElement("login").click();
    cy.getElement("emailInput").type("invalid@invalid");
    cy.getElement("passwordInput").type("invalid");
    cy.getElement("loginButton").click();
    cy.getElement("errorMessages")
      .should("exist")
      .and("have.text", "Email not found sign in first");
  });

  it("Verificar se o login é rejeitado com email válido e senha inválida", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL }) => {
      cy.getElement("login").click();
      cy.getElement("emailInput").type(EMAIL);
      cy.getElement("passwordInput").type("invalid");
      cy.getElement("loginButton").click();
      cy.getElement("errorMessages")
        .should("exist")
        .and("have.text", "Wrong email/password combination");
    });
  });

  it("Verificar se o login é rejeitado com email inválido e senha válida", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ PASSWORD }) => {
      cy.getElement("login").click();
      cy.getElement("emailInput").type("invalid@invalid");
      cy.getElement("passwordInput").type(PASSWORD);
      cy.getElement("loginButton").click();
      cy.getElement("errorMessages")
        .should("exist")
        .and("have.text", "Email not found sign in first");
    });
  });

  it("Verificar se o login é rejeitado com email e senha vazios", () => {
    cy.getElement("login").click();
    cy.getElement("loginButton").click();
    cy.getElement("emailInput")
      .invoke("prop", "validationMessage")
      .should("be.a", "string")
      .and("not.be.empty");
  });

  it("Verificar se o login é rejeitado com email válido e senha vazia", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL }) => {
      cy.getElement("login").click();
      cy.getElement("emailInput").type(EMAIL);
      cy.getElement("loginButton").click();
      cy.getElement("passwordInput")
        .invoke("prop", "validationMessage")
        .should("be.a", "string")
        .and("not.be.empty");
    });
  });
});
