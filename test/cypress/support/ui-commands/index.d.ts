export {};

declare global {
  namespace Cypress {
    interface Chainable {
      getByDataCy(
        selector: string,
        ...args: any[]
      ): Chainable<JQuery<HTMLElement>>;
      loginWithSession(
        email?: string,
        password?: string,
      ): Chainable<JQuery<HTMLElement>>;
    }
  }
}
