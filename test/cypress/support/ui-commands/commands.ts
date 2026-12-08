Cypress.Commands.add("getByDataCy", (selector, ...args) => {
  return cy.get(`[data-cy=${selector}]`, ...args);
});

Cypress.Commands.add(
  "loginWithSession",
  (email?: string, password?: string) => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
      const userEmail = email ?? EMAIL;
      const userPassword = password ?? PASSWORD;

      cy.session([userEmail, userPassword], () => {
        cy.request({
          method: "POST",
          url: "/api/users/login",
          body: { user: { email: userEmail, password: userPassword } },
        }).then(({ body }) => {
          window.localStorage.setItem("authToken", body.token);
        });
      });
    });
  },
);
