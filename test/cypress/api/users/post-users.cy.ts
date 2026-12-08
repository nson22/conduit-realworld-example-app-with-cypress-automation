import Ajv from "ajv";
import { userSchema } from "../../support/common/schemas/user-schema";
import { createUser } from "../../support/common/users";

const ajv = new Ajv();

describe("Users API tests", () => {
  context("invalid scenarios for endpoint /api/users", () => {
    it("rejects registration with an already registered email", () => {
      cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
        cy.createUser(EMAIL, PASSWORD).then((registration) => {
          expect(registration.status, "initial registration").to.eq(201);
          const { username, email } = registration.body.user;

          cy.postRequest({
            url: "/api/users",
            body: {
              user: { username, email, password: PASSWORD },
            },
          }).then((response) => {
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.status).to.eq(422);
            expect(response.body).to.deep.equal({
              errors: { body: ["Email already exists.. try logging in"] },
            });
          });
        });
      });
    });

    it("rejects registration with an already registered username", () => {
      cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
        cy.createUser(EMAIL, PASSWORD).then((registration) => {
          expect(registration.status, "initial registration").to.eq(201);
          const { username, email } = registration.body.user;
          const newEmail = email.replace("@", "-duplicate-username@");

          cy.postRequest({
            url: "/api/users",
            body: {
              user: { username, email: newEmail, password: PASSWORD },
            },
          }).then((response) => {
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.status).to.eq(409);
            expect(response.body).to.deep.equal({
              errors: { username: ["has already been taken"] },
            });
          });
        });
      });
    });

    Cypress._.each(["username", "email", "password"], (field) => {
      it(`rejects user creation without ${field}`, () => {
        cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
          const { user } = createUser(EMAIL, PASSWORD);

          cy.postRequest({
            url: "/api/users",
            body: { user: Cypress._.omit(user, field) },
          }).then((response) => {
            expect(response.status).to.eq(422);
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.body)
              .to.have.nested.property("errors.body")
              .that.is.an("array").and.is.not.empty;
          });
        });
      });
    });
    Cypress._.each([{}, { user: null }], (body) => {
      const scenario = "user" in body ? "a null user object" : "no user object";

      it(`rejects registration with ${scenario}`, () => {
        cy.postRequest({ url: "/api/users", body }).then((response) => {
          expect(response.status).to.be.within(400, 499);
          expect(response.headers["content-type"]).to.include(
            "application/json",
          );
        });
      });
    });

    Cypress._.each(["username", "email", "password"], (field) => {
      Cypress._.each(
        { empty: "", null: null, "whitespace-only": "   " },
        (value, label) => {
          it(`rejects registration with a ${label} ${field}`, () => {
            cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
              const { user } = createUser(
                EMAIL.replace("@", `-${Date.now()}@`),
                PASSWORD,
              );

              cy.postRequest({
                url: "/api/users",
                body: { user: { ...user, [field]: value } },
              }).then((response) => {
                expect(response.status).to.eq(422);
                expect(response.headers["content-type"]).to.include(
                  "application/json",
                );
                expect(response.body)
                  .to.have.nested.property("errors.body")
                  .that.is.an("array").and.is.not.empty;
              });
            });
          });
        },
      );
    });

    it("rejects registration with a malformed email address", () => {
      cy.env(["PASSWORD"]).then(({ PASSWORD }) => {
        const body = createUser(`malformed-email-${Date.now()}`, PASSWORD);

        cy.postRequest({ url: "/api/users", body }).then((response) => {
          expect(response.status).to.eq(422);
          expect(response.headers["content-type"]).to.include(
            "application/json",
          );
          expect(response.body)
            .to.have.nested.property("errors.body")
            .that.is.an("array").and.is.not.empty;
        });
      });
    });
  });

  context("valid scenarios for endpoint /api/users", () => {
    it("verify a new user registration", () => {
      cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
        const body = createUser(
          EMAIL.replace("@", `-${Date.now()}@`),
          PASSWORD,
        );
        const { email, username } = body.user;

        cy.postRequest({ url: "/api/users", body }).then((response) => {
          expect(response.headers["content-type"]).to.include(
            "application/json",
          );
          expect(response.status).to.eq(201);
          const valid = userSchema(response.body);
          expect(valid, ajv.errorsText(userSchema.errors)).to.eq(true);
          expect(response.body.user).to.include({ email, username });
          expect(response.body.user).not.to.have.property("password");
        });
      });
    });
  });
});
