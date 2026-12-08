import { createArticle } from "../../support/common/article";

describe("POST /api/articles", () => {
  it("rejects an unauthenticated request", () => {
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

  context("authenticated requests", () => {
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

    it("rejects a second article with the same title", () => {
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
        it(`rejects an article with a ${variant} ${field}`, () => {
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
      { label: "a missing article object", body: {} },
      { label: "a null article object", body: { article: null } },
    ]) {
      it(`rejects a request with ${label}`, () => {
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
      { label: "a string tagList", tagList: "testing" },
      { label: "a non-string tag", tagList: [123] },
    ]) {
      it(`rejects ${label} without saving the article`, () => {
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
      it(`creates an article with an ${variant} tagList`, () => {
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

    it("creates an article and persists the submitted fields and tags", () => {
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
