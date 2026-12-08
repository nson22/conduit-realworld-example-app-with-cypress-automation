import Ajv from "ajv";
import { userSchema } from "../../support/common/schemas/user-schema";

const ajv = new Ajv();

describe("Users API tests", () => {
  context("invalid scenarios for endpoint /api/users/login", () => {
    it("rejects login with an unrecognized email address", () => {
      cy.env(["PASSWORD"]).then(({ PASSWORD }) => {
        const email = `unknown-${Date.now()}@example.com`;

        cy.login(email, PASSWORD).then((response) => {
          expect(response.headers["content-type"]).to.include(
            "application/json",
          );
          expect(response.status).to.eq(404);
          expect(response.body).to.deep.equal({
            errors: { body: ["Email not found sign in first"] },
          });
        });
      });
    });

    it("rejects login with a malformed email address", () => {
      cy.env(["PASSWORD"]).then(({ PASSWORD }) => {
        cy.login(`malformed-email-${Date.now()}`, PASSWORD).then((response) => {
          expect(response.status).to.eq(404);
          expect(response.headers["content-type"]).to.include(
            "application/json",
          );
          expect(response.body).to.deep.equal({
            errors: { body: ["Email not found sign in first"] },
          });
        });
      });
    });

    it("rejects login with an incorrect password", () => {
      cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
        cy.createUser(EMAIL, PASSWORD).then((response) => {
          expect(response.status, "initial response").to.eq(201);
          const { email } = response.body.user;
          const wrongPassword =
            PASSWORD === "wrong-password"
              ? "another-wrong-password"
              : "wrong-password";

          cy.login(email, wrongPassword).then((response) => {
            expect(response.status).to.eq(422);
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.body).to.deep.equal({
              errors: { body: ["Wrong email/password combination"] },
            });
          });
        });
      });
    });

    it("rejects login with missing, empty, or null credentials", () => {
      cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
        cy.createUser(EMAIL, PASSWORD).then((registration) => {
          expect(registration.status, "initial registration").to.eq(201);
          const { email } = registration.body.user;
          const cases = [
            { label: "missing email", user: { password: PASSWORD } },
            { label: "empty email", user: { email: "", password: PASSWORD } },
            { label: "null email", user: { email: null, password: PASSWORD } },
            { label: "missing password", user: { email } },
            { label: "empty password", user: { email, password: "" } },
            { label: "null password", user: { email, password: null } },
          ];

          cases.forEach(({ label, user }) => {
            cy.postRequest({ url: "/api/users/login", body: { user } }).then(
              (response) => {
                expect(response.status, label).to.be.within(400, 499);
                expect(response.headers["content-type"], label).to.include(
                  "application/json",
                );
              },
            );
          });
        });
      });
    });

    it("rejects login with a missing or null user object", () => {
      [{}, { user: null }].forEach((body) => {
        cy.postRequest({ url: "/api/users/login", body }).then((response) => {
          const label = JSON.stringify(body);
          expect(response.status, label).to.be.within(400, 499);
          expect(response.headers["content-type"], label).to.include(
            "application/json",
          );
        });
      });
    });
  });

  context("valid scenarios for endpoint /api/users/login", () => {
    it("Verify successful login with valid credentials", () => {
      cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
        cy.createUser(EMAIL, PASSWORD).then((registration) => {
          expect(registration.status, "initial registration").to.eq(201);
          const { email, username } = registration.body.user;

          cy.login(email, PASSWORD).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            const valid = userSchema(response.body);
            expect(valid, ajv.errorsText(userSchema.errors)).to.eq(true);
            expect(response.body.user).to.include({ email, username });
          });
        });
      });
    });
  });
});
