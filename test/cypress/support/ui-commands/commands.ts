import { ElementName, selectors } from "./selectors";

Cypress.Commands.add("getElement", (name: ElementName) => {
  const target = selectors[name];

  return typeof target === "string"
    ? cy.get(target)
    : cy.contains(target.selector, target.text);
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
