import Ajv from "ajv";
import { userSchema } from "../../support/common/schemas/user-schema";
import { createUser } from "../../support/common/users";

const ajv = new Ajv();

describe("Testes da API de usuários", () => {
  context("cenários inválidos do endpoint /api/users", () => {
    it("rejeita cadastro com email já cadastrado", () => {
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

    it("rejeita cadastro com username já cadastrado", () => {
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
      it(`rejeita a criação de usuário sem ${field}`, () => {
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
      const scenario = "user" in body ? "objeto user nulo" : "objeto user ausente";

      it(`rejeita cadastro com ${scenario}`, () => {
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
        { vazio: "", nulo: null, "só com espaços": "   " },
        (value, label) => {
          it(`rejeita cadastro com ${field} ${label}`, () => {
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

    it("rejeita cadastro com email mal formatado", () => {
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

  context("cenários válidos do endpoint /api/users", () => {
    it("Verificar o cadastro de um novo usuário", () => {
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
