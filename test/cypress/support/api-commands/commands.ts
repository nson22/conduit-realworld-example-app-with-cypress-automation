import { ArticleRequest, createArticle } from "../common/article";
import { createUser, UsersRequest } from "../common/users";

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

Cypress.Commands.add(
  "putRequest",
  (options: Partial<Cypress.RequestOptions>) => {
    return cy.request({
      method: "PUT",
      ...options,
      failOnStatusCode: false,
    });
  },
);

Cypress.Commands.add(
  "deleteRequest",
  (options: Partial<Cypress.RequestOptions>) => {
    return cy.request({
      method: "DELETE",
      ...options,
      failOnStatusCode: false,
    });
  },
);

Cypress.Commands.add(
  "patchRequest",
  (options: Partial<Cypress.RequestOptions>) => {
    return cy.request({
      method: "PATCH",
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

Cypress.Commands.add("createUser", (email: string, password: string) => {
  const { user }: UsersRequest = createUser(email, password);

  const newEmail = user.email.replace("@", `${Date.now()}@`);
  user.email = newEmail;

  cy.writeFile(
    "cypress/fixture/newUserData.json",
    { newEmail },
    { encoding: "utf-8" },
  );

  cy.postRequest({
    url: "/api/users",
    body: {
      user,
    },
  });
});

Cypress.Commands.add("createArticle", (authToken: string) => {
  const article: ArticleRequest = createArticle();

  cy.postRequest({
    url: "/api/articles",
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
    body: {
      article,
    },
  });
});
