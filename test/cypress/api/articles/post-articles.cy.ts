import { createArticle } from "../../support/common/article";

describe("POST /api/articles", () => {
  it("rejeita uma requisição não autenticada", () => {
    cy.postRequest({
      url: "/api/articles",
      body: { article: createArticle() },
    }).then((response) => {
      expect(response.status).to.eq(401);
      expect(response.headers["content-type"]).to.include("application/json");
      expect(response.body).to.deep.equal({
        errors: { body: ["You need to login first!"] },
      });
    });
  });

  context("requisições autenticadas", () => {
    beforeEach(() => {
      cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
        cy.login(EMAIL, PASSWORD).then((response) => {
          expect(response.status, "login").to.eq(200);
          cy.wrap({ Authorization: `Bearer ${response.body.user.token}` }).as(
            "articleHeaders",
          );
        });
      });
    });

    it("rejeita um segundo artigo com o mesmo título", () => {
      const body = { article: createArticle() };

      cy.get<Record<string, string>>("@articleHeaders").then((headers) => {
        const request = { url: "/api/articles", headers, body };

        cy.postRequest(request).then((creation) => {
          expect(creation.status, "initial creation").to.eq(201);

          cy.postRequest(request).then((response) => {
            expect(response.status).to.eq(422);
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.body.errors.body).to.have.length(1);
            expect(response.body.errors.body[0]).to.contain(
              "Title already exists",
            );
          });
        });
      });
    });

    for (const { field, message } of [
      { field: "title", message: "A title is required" },
      { field: "description", message: "A description is required" },
      { field: "body", message: "An article body is required" },
    ]) {
      for (const variant of ["missing", "empty"]) {
        it(`rejeita um artigo com ${field} ${variant === "missing" ? "ausente" : "vazio"}`, () => {
          const validArticle = createArticle();
          const article =
            variant === "missing"
              ? Cypress._.omit(validArticle, field)
              : { ...validArticle, [field]: "" };

          cy.get<Record<string, string>>("@articleHeaders").then((headers) => {
            cy.postRequest({
              url: "/api/articles",
              headers,
              body: { article },
            }).then((response) => {
              expect(response.status).to.eq(422);
              expect(response.headers["content-type"]).to.include(
                "application/json",
              );
              expect(response.body).to.deep.equal({
                errors: { body: [message] },
              });
            });
          });
        });
      }
    }

    for (const { label, body } of [
      { label: "objeto article ausente", body: {} },
      { label: "objeto article nulo", body: { article: null } },
    ]) {
      it(`rejeita uma requisição com ${label}`, () => {
        cy.get<Record<string, string>>("@articleHeaders").then((headers) => {
          cy.postRequest({ url: "/api/articles", headers, body }).then(
            (response) => {
              expect(response.status).to.be.within(400, 499);
              expect(response.headers["content-type"]).to.include(
                "application/json",
              );
            },
          );
        });
      });
    }

    for (const { label, tagList } of [
      { label: "uma tagList do tipo string", tagList: "testing" },
      { label: "uma tag que não é string", tagList: [123] },
    ]) {
      it(`rejeita ${label} sem salvar o artigo`, () => {
        const slug = `invalid-tags-${Cypress._.random(100000, 999999)}-${Date.now()}`;
        const article = { ...createArticle(), title: slug, tagList };

        cy.get<Record<string, string>>("@articleHeaders").then((headers) => {
          cy.postRequest({
            url: "/api/articles",
            headers,
            body: { article },
          }).then((response) => {
            cy.getRequest({ url: `/api/articles/${slug}`, headers }).then(
              (lookup) => {
                expect(
                  lookup.status,
                  "article lookup after invalid creation",
                ).to.eq(404);
                expect(
                  response.status,
                  "invalid tagList response",
                ).to.be.within(400, 499);
                expect(response.headers["content-type"]).to.include(
                  "application/json",
                );
              },
            );
          });
        });
      });
    }

    for (const variant of ["empty", "omitted"]) {
      it(`cria um artigo com tagList ${variant === "empty" ? "vazia" : "omitida"}`, () => {
        const { title, description, body } = createArticle();
        const fields = { title, description, body };
        const article =
          variant === "empty" ? { ...fields, tagList: [] } : fields;

        cy.get<Record<string, string>>("@articleHeaders").then((headers) => {
          cy.postRequest({
            url: "/api/articles",
            headers,
            body: { article },
          }).then((response) => {
            expect(response.status).to.eq(201);
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.body.article).to.include(fields);
            expect(response.body.article.tagList).to.deep.equal([]);
          });
        });
      });
    }

    it("cria um artigo e persiste os campos e tags enviados", () => {
      const { title, description, body } = createArticle();
      const fields = { title, description, body };
      const tagList = ["testing", "automation"];

      cy.get<Record<string, string>>("@articleHeaders").then((headers) => {
        cy.postRequest({
          url: "/api/articles",
          headers,
          body: { article: { ...fields, tagList } },
        }).then((response) => {
          expect(response.status).to.eq(201);
          expect(response.headers["content-type"]).to.include(
            "application/json",
          );
          expect(response.body.article).to.include(fields);
          expect(response.body.article.tagList).to.have.members(tagList);
          const { slug } = response.body.article;
          expect(slug).to.be.a("string").and.not.be.empty;

          cy.getRequest({
            url: `/api/articles/${encodeURIComponent(slug)}`,
            headers,
          }).then((lookup) => {
            expect(lookup.status).to.eq(200);
            expect(lookup.body.article).to.include({ ...fields, slug });
            expect(lookup.body.article.tagList).to.have.members(tagList);
          });
        });
      });
    });
  });
});
