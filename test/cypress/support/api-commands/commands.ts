Cypress.Commands.add(
  "getRequest",
  (options: Partial<Cypress.RequestOptions>) => {
    return cy.request({
      method: "GET",
      ...options,
      failOnStatusCode: false,
    });
  },
);

Cypress.Commands.add(
  "postRequest",
  (options: Partial<Cypress.RequestOptions>) => {
    return cy.request({
      method: "POST",
      ...options,
      failOnStatusCode: false,
    });
  },
);

Cypress.Commands.add("login", (email: string, password: string) => {
  return cy.postRequest({
    url: "/api/users/login",
    body: { user: { email, password } },
  });
});
