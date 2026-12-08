import Ajv from "ajv";
import { userSchema } from "../../support/common/schemas/user-schema";

const ajv = new Ajv();

describe("Testes da API de usuários", () => {
  context("cenários inválidos do endpoint /api/users/login", () => {
    it("rejeita login com email não reconhecido", () => {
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

    it("rejeita login com email mal formatado", () => {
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

    it("rejeita login com senha incorreta", () => {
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

    it("rejeita login com credenciais ausentes, vazias ou nulas", () => {
      cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
        cy.createUser(EMAIL, PASSWORD).then((registration) => {
          expect(registration.status, "initial registration").to.eq(201);
          const { email } = registration.body.user;
          const cases = [
            { label: "email ausente", user: { password: PASSWORD } },
            { label: "email vazio", user: { email: "", password: PASSWORD } },
            { label: "email nulo", user: { email: null, password: PASSWORD } },
            { label: "senha ausente", user: { email } },
            { label: "senha vazia", user: { email, password: "" } },
            { label: "senha nula", user: { email, password: null } },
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

    it("rejeita login com objeto user ausente ou nulo", () => {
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

  context("cenários válidos do endpoint /api/users/login", () => {
    it("Verificar o login com sucesso usando credenciais válidas", () => {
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
