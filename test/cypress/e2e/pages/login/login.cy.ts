describe("Login Feature usando Page Objects", () => {
  it("Verify successful login with valid credentials", () => {
    cy.visit("http://localhost:3000");

    cy.get("[href='/login']");

    // home.accessLoginPage();
    // login.validateLoginPage();

    // cy.intercept("POST", "api/users/login").as("postLogin");
    // cy.intercept("GET", "api/user").as("getUser");

    // login.loginWithValidCredentials(
    //   Cypress.env("emailDefault"),
    //   Cypress.env("passwordDefault"),
    // );

    // cy.wait("@postLogin").its("response.statusCode").should("eq", 200);

    // cy.wait("@getUser").then(({ response }) => {
    //   expect(response.statusCode).to.be.eq(200);
    //   expect(response.body).to.not.eq("undefined");
    //   expect(response.body.user).to.have.property("username");
    //   expect(response.body.user).to.have.property("email", "email@email.com");
    //   expect(response.body.user)
    //     .to.have.property("token")
    //     .and.to.be.a("string");
    //   expect(response.body.user).to.have.property("image").and.to.be.a("null");
    //   expect(response.body.user).to.have.property("bio").and.to.be.a("null");
    // });
  });
});
