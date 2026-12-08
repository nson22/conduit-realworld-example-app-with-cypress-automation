describe("Login Feature", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it("Verify successful login with valid credentials", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
      cy.getByDataCy("login").click();
      cy.getByDataCy("emailInput").type(EMAIL);
      cy.getByDataCy("passwordInput").type(PASSWORD);
      cy.getByDataCy("loginButton").click();
      cy.getByDataCy("feedTab").should("exist").and("have.class", "active");
    });
  });

  it("Verify rejects login with invalid credentials", () => {
    cy.getByDataCy("login").click();
    cy.getByDataCy("emailInput").type("invalid@invalid");
    cy.getByDataCy("passwordInput").type("invalid");
    cy.getByDataCy("loginButton").click();
    cy.getByDataCy("errorMessages")
      .should("exist")
      .and("have.text", "Email not found sign in first");
  });

  it("Verify rejects login with valid email and invalid password", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL }) => {
      cy.getByDataCy("login").click();
      cy.getByDataCy("emailInput").type(EMAIL);
      cy.getByDataCy("passwordInput").type("invalid");
      cy.getByDataCy("loginButton").click();
      cy.getByDataCy("errorMessages")
        .should("exist")
        .and("have.text", "Wrong email/password combination");
    });
  });

  it("Verify rejects login with invalid email and valid password", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ PASSWORD }) => {
      cy.getByDataCy("login").click();
      cy.getByDataCy("emailInput").type("invalid@invalid");
      cy.getByDataCy("passwordInput").type(PASSWORD);
      cy.getByDataCy("loginButton").click();
      cy.getByDataCy("errorMessages")
        .should("exist")
        .and("have.text", "Email not found sign in first");
    });
  });

  it("Verify rejects login with emptyu email and empty password values", () => {
    cy.getByDataCy("login").click();
    cy.getByDataCy("loginButton").click();
    cy.getByDataCy("emailInput")
      .invoke("prop", "validationMessage")
      .should("be.a", "string")
      .and("not.be.empty");
  });

  it("Verify rejects login with valid email and empty password", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL }) => {
      cy.getByDataCy("login").click();
      cy.getByDataCy("emailInput").type(EMAIL);
      cy.getByDataCy("loginButton").click();
      cy.getByDataCy("passwordInput")
        .invoke("prop", "validationMessage")
        .should("be.a", "string")
        .and("not.be.empty");
    });
  });
});
