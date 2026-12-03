export {};

declare global {
  namespace Cypress {
    interface Chainable {
      getRequest(
        options: Partial<Cypress.RequestOptions>,
      ): Chainable<Cypress.Response<any>>;
      postRequest(
        options: Partial<Cypress.RequestOptions>,
      ): Chainable<Cypress.Response<any>>;
      putRequest(
        options: Partial<Cypress.RequestOptions>,
      ): Chainable<Cypress.Response<any>>;
      deleteRequest(
        options: Partial<Cypress.RequestOptions>,
      ): Chainable<Cypress.Response<any>>;
      patchRequest(
        options: Partial<Cypress.RequestOptions>,
      ): Chainable<Cypress.Response<any>>;
      login(email: string, password: string): Chainable<Cypress.Response<any>>;
      createUser(
        email: string,
        password: string,
      ): Chainable<Cypress.Response<any>>;
      saveUserToFixture(
        username: string,
        email: string,
      ): Chainable<Cypress.Response<any>>;
      createArticle(authToken: string): Chainable<Cypress.Response<any>>;
    }
  }
}
