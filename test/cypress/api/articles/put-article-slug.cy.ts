import { ArticleResponse, createArticle } from "../../support/common/article";

interface ArticleSetup {
  original: ArticleResponse;
  url: string;
  headers: { Authorization: string };
}

describe("PUT /api/articles/{slug}", () => {
  beforeEach(() => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
      cy.login(EMAIL, PASSWORD).then((login) => {
        expect(login.status, "author login").to.eq(200);
        const token = login.body.user.token;

        cy.createArticle(token).then((creation) => {
          expect(creation.status, "article creation").to.eq(201);
          const original: ArticleResponse = creation.body.article;

          cy.wrap({
            original,
            url: `/api/articles/${encodeURIComponent(original.slug)}`,
            headers: { Authorization: `Bearer ${token}` },
          }).as("articleSetup");
        });
      });
    });
  });

  it("rejeita uma requisição não autenticada", () => {
    cy.get<ArticleSetup>("@articleSetup").then(({ url }) => {
      cy.putRequest({
        url,
        body: { article: { title: "Updated title" } },
      }).then((response) => {
        expect(response.status).to.eq(401);
        expect(response.headers["content-type"]).to.include("application/json");
        expect(response.body).to.deep.equal({
          errors: { body: ["You need to login first!"] },
        });
      });
    });
  });

  it("retorna 404 para um slug inexistente", () => {
    cy.get<ArticleSetup>("@articleSetup").then(({ url, headers }) => {
      cy.putRequest({
        url: `${url}-missing-${Date.now()}`,
        headers,
        body: { article: { title: "Updated title" } },
      }).then((response) => {
        expect(response.status).to.eq(404);
        expect(response.headers["content-type"]).to.include("application/json");
        expect(response.body.errors.body).to.have.length(1);
        expect(response.body.errors.body[0]).to.contain("Article not found");
      });
    });
  });

  it("rejeita a atualização feita por outro usuário", () => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
      cy.createUser(EMAIL, PASSWORD).then((registration) => {
        expect(registration.status, "second user registration").to.eq(201);
        const token = registration.body.user.token;

        cy.get<ArticleSetup>("@articleSetup").then(({ url }) => {
          cy.putRequest({
            url,
            headers: { Authorization: `Bearer ${token}` },
            body: { article: { title: "Updated title" } },
          }).then((response) => {
            expect(response.status).to.eq(403);
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.body).to.deep.equal({
              errors: { body: ["You are not the author of this article"] },
            });
          });
        });
      });
    });
  });

  for (const { label, body } of [
    { label: "objeto article ausente", body: {} },
    { label: "objeto article nulo", body: { article: null } },
  ]) {
    it(`rejeita uma atualização com ${label}`, () => {
      cy.get<ArticleSetup>("@articleSetup").then(({ url, headers }) => {
        cy.putRequest({ url, headers, body }).then((response) => {
          expect(response.status).to.be.within(400, 499);
          expect(response.headers["content-type"]).to.include(
            "application/json",
          );
        });
      });
    });
  }

  const fields = [
    "slug",
    "title",
    "description",
    "body",
    "tagList",
    "createdAt",
    "updatedAt",
    "favorited",
    "favoritesCount",
    "author.username",
    "author.bio",
    "author.image",
    "author.following",
  ];

  for (const field of fields) {
    it(`mantém ${field} quando enviado como string vazia`, () => {
      cy.get<ArticleSetup>("@articleSetup").then(({ url, headers }) => {
        const article = Cypress._.set({}, field, "");

        cy.getRequest({ url, headers }).then((current) => {
          expect(current.status, "article before update").to.eq(200);
          const originalValue = Cypress._.get(current.body.article, field);

          cy.putRequest({ url, headers, body: { article } }).then(
            (response) => {
              expect(response.status).to.eq(200);
              expect(response.headers["content-type"]).to.include(
                "application/json",
              );
              expect(Cypress._.get(response.body.article, field)).to.deep.equal(
                originalValue,
              );
            },
          );
        });
      });
    });
  }

  it("atualiza o artigo e persiste as alterações no novo slug", () => {
    const { title, description, body } = createArticle();
    const changes = { title, description, body };

    cy.get<ArticleSetup>("@articleSetup").then(({ original, url, headers }) => {
      cy.putRequest({ url, headers, body: { article: changes } }).then(
        (response) => {
          expect(response.status).to.eq(200);
          expect(response.headers["content-type"]).to.include(
            "application/json",
          );
          expect(response.body.article).to.include(changes);
          const { slug } = response.body.article;
          expect(slug).to.be.a("string").and.not.be.empty;
          expect(slug).not.to.eq(original.slug);

          cy.getRequest({
            url: `/api/articles/${encodeURIComponent(slug)}`,
            headers,
          }).then((current) => {
            expect(current.status).to.eq(200);
            expect(current.body.article).to.include({ ...changes, slug });
          });
        },
      );
    });
  });

  it("atualiza apenas a descrição e mantém os demais campos do artigo", () => {
    cy.get<ArticleSetup>("@articleSetup").then(({ original, url, headers }) => {
      const description = `Updated description for ${original.slug}`;
      const expected = {
        description,
        slug: original.slug,
        title: original.title,
        body: original.body,
      };

      cy.getRequest({ url, headers }).then((beforeUpdate) => {
        expect(beforeUpdate.status, "article before update").to.eq(200);
        const { tagList } = beforeUpdate.body.article;

        cy.putRequest({
          url,
          headers,
          body: { article: { description } },
        }).then((response) => {
          expect(response.status).to.eq(200);
          expect(response.body.article).to.include(expected);

          cy.getRequest({ url, headers }).then((current) => {
            expect(current.status).to.eq(200);
            expect(current.body.article).to.include(expected);
            expect(current.body.article.tagList).to.have.members(tagList);
          });
        });
      });
    });
  });
});
