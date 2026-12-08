import {
  ArticleRequest,
  ArticleResponse,
  createArticle,
} from "../../support/common/article";
import Ajv from "ajv";
import { articleSchema } from "../../support/common/schemas/article-schema";

const ajv = new Ajv({ allErrors: true });

describe("Testes da API de artigos", () => {
  beforeEach(() => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
      cy.login(EMAIL, PASSWORD).then((response) => {
        cy.wrap(response.body.user.token).as("authToken");
      });
    });
  });

  context("cenários inválidos do endpoint /api/articles", () => {
    // FIXME: Check with PO if the endpoint require token authentication or not
    it("Verificar se requisições não autenticadas são rejeitadas.", () => {
      cy.getRequest({
        url: "/api/articles",
      }).then((response) => {
        expect(response.headers["content-type"]).to.include("application/json");
        expect(response.status).to.eq(401);
        expect(response.body).to.deep.equal({
          errors: {
            token: ["is missing"],
          },
        });
      });
    });

    // FIXME: Check with PO if the endpoint require token authentication or not and if make sense 422 Unexpected error response
    Cypress._.each(["tag", "author", "favorited"], (param) => {
      it(`Verificar se requisições não autenticadas são rejeitadas (no cenário ${param}).`, () => {
        const article: ArticleRequest = createArticle();

        cy.get("@authToken").then((authToken) => {
          cy.createArticle(authToken);

          cy.getRequest({
            url: "/api/articles",
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
            body: {
              article: {
                title: param === "title" ? "" : article.title,
                description: param === "description" ? "" : article.description,
                body: param === "body" ? "" : article.body,
                tagList: [],
              },
            },
          }).then((response) => {
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.status).to.eq(422);
            expect(response.body).to.deep.equal({
              errors: {
                token: ["is missing"],
              },
            });
          });
        });
      });
    });
  });

  context("cenários válidos do endpoint /api/articles", () => {
    // FIXME: The API return a worng status code for a http GET method
    Cypress._.each(["author", "tag"], (param) => {
      it(`Verificar o filtro por ${param}`, () => {
        cy.get("@authToken").then((authToken) => {
          cy.createArticle(authToken).then((response) => {
            expect(
              response.status,
              `create article status: ${JSON.stringify(response.body?.errors ?? {})}`,
            ).to.eq(201);
            const article: ArticleResponse = response.body.article;

            const params = {
              tag: article.tagList[0],
              author: article.author.username,
            }[param];

            cy.getRequest({
              url: "/api/articles",
              headers: {
                Authorization: `Bearer ${authToken}`,
              },
              qs: { [param]: params },
            }).then((response) => {
              const articles: ArticleResponse[] = response.body.articles;

              expect(response.headers["content-type"]).to.include(
                "application/json",
              );
              expect(response.status).to.eq(200);

              const valid = articleSchema(response.body);
              expect(valid, ajv.errorsText(articleSchema.errors)).to.eq(true);

              for (const article of articles) {
                for (const [property, value] of Object.entries(article)) {
                  expect(article).to.have.property(property, value);
                }
              }
            });
          });
        });
      });
    });

    it("Verificar o filtro pelo usuário que favoritou os artigos.", () => {
      cy.get("@authToken").then((authToken) => {
        const headers = { Authorization: `Bearer ${authToken}` };

        cy.createArticle(authToken).then(({ status, body }) => {
          expect(status).to.eq(201);
          const article: ArticleResponse = body.article;
          const favoriteUrl = `/api/articles/${encodeURIComponent(article.slug)}/favorite`;

          cy.postRequest({ url: favoriteUrl, headers }).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.body.article.favorited).to.eq(true);
          });

          cy.createArticle(authToken).then(({ status, body }) => {
            expect(status).to.eq(201);
            const unfavoritedArticle: ArticleResponse = body.article;

            cy.getRequest({
              url: "/api/articles",
              headers,
              qs: { favorited: article.author.username },
            }).then((response) => {
              expect(response.status).to.eq(200);
              const valid = articleSchema(response.body);
              expect(valid, ajv.errorsText(articleSchema.errors)).to.eq(true);

              const articles: ArticleResponse[] = response.body.articles;
              const slugs = articles.map(({ slug }) => slug);
              expect(slugs).to.include(article.slug);
              expect(slugs).not.to.include(unfavoritedArticle.slug);
            });
          });

          cy.deleteRequest({ url: favoriteUrl, headers })
            .its("status")
            .should("eq", 200);
        });
      });
    });

    it("Verificar a paginação dos resultados.", () => {
      cy.get("@authToken").then((authToken) => {
        cy.createArticle(authToken).then(() => {
          cy.getRequest({
            url: "/api/articles",
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
            qs: { offset: 1 },
          }).then((response) => {
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.status).to.eq(200);

            const valid = articleSchema(response.body);
            expect(valid, ajv.errorsText(articleSchema.errors)).to.eq(true);

            const articles: ArticleResponse[] = response.body.articles;

            for (const article of articles) {
              for (const [property, value] of Object.entries(article)) {
                expect(article).to.have.property(property, value);
              }
            }
          });
        });
      });
    });

    it("Verificar o limite de resultados por página.", () => {
      cy.get("@authToken").then((authToken) => {
        cy.createArticle(authToken).then(() => {
          cy.getRequest({
            url: "/api/articles",
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
            qs: { limit: 1 },
          }).then((response) => {
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.status).to.eq(200);

            const valid = articleSchema(response.body);
            expect(valid, ajv.errorsText(articleSchema.errors)).to.eq(true);

            const articles: ArticleResponse[] = response.body.articles;

            expect(articles).to.have.length(1);

            for (const article of articles) {
              for (const [property, value] of Object.entries(article)) {
                expect(article).to.have.property(property, value);
              }
            }
          });
        });
      });
    });

    it("Verificar a paginação dos resultados (com limit e offset).", () => {
      cy.get("@authToken").then((authToken) => {
        const LIMIT = Cypress._.random(1, 10);
        const OFFSET = Cypress._.random(1, 10);

        Array.from({ length: LIMIT }, () => {
          cy.createArticle(authToken);
        });

        cy.getRequest({
          url: "/api/articles",
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
          qs: { limit: LIMIT, offset: OFFSET },
        }).then((response) => {
          expect(response.headers["content-type"]).to.include(
            "application/json",
          );
          expect(response.status).to.eq(200);

          const valid = articleSchema(response.body);
          expect(valid, ajv.errorsText(articleSchema.errors)).to.eq(true);

          const articles: ArticleResponse[] = response.body.articles;

          expect(articles).to.have.length(LIMIT);

          for (const article of articles) {
            for (const [property, value] of Object.entries(article)) {
              expect(article).to.have.property(property, value);
            }
          }
        });
      });
    });

    it("Verificar a listagem de artigos para requisições autenticadas.", () => {
      cy.get("@authToken").then((authToken) => {
        cy.createArticle(authToken);

        cy.getRequest({
          url: "/api/articles",
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }).then((response) => {
          expect(response.headers["content-type"]).to.include(
            "application/json",
          );
          expect(response.status).to.eq(200);

          const valid = articleSchema(response.body);
          expect(valid, ajv.errorsText(articleSchema.errors)).to.eq(true);

          const articles: ArticleResponse[] = response.body.articles;
          expect(articles).to.length.gte(1);

          for (const article of articles) {
            for (const [property, value] of Object.entries(article)) {
              expect(article).to.have.property(property, value);
            }
          }
        });
      });
    });
  });
});
