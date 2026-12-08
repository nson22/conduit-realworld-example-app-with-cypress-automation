import { ElementName } from "./selectors";

declare global {
  namespace Cypress {
    interface Chainable {
      getElement(name: ElementName): Chainable<JQuery<HTMLElement>>;
      loginWithSession(
        email?: string,
        password?: string,
      ): Chainable<JQuery<HTMLElement>>;
    }
  }
}
