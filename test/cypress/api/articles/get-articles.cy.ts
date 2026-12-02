import {
  ArticleRequest,
  ArticleResponse,
  createArticle,
} from "../../fixtures/article";
import Ajv from "ajv";
import { articleSchema } from "../../fixtures/schemas/article-schema";

const ajv = new Ajv({ allErrors: true });

describe("Articles API tests", () => {
  context("invalid scenarios for endpoint /api/articles", () => {
    beforeEach(() => {
      cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
        cy.login(EMAIL, PASSWORD).then((response) => {
          cy.wrap(response.body.user.token).as("authToken");
        });
      });
    });

    // FIXME: Check with PO if the endpoint require token authentication or not
    it("should able to block access without authentication", () => {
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
    Cypress._.each(["tag", "author", "favorited"], ($field) => {
      it(`should able to block access without a valid ${$field} param`, () => {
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
                title: $field === "title" ? "" : article.title,
                description:
                  $field === "description" ? "" : article.description,
                body: $field === "body" ? "" : article.body,
                tagList: [],
              },
            },
          }).then((response) => {
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.status).to.eq(401);
            expect(response.body).to.deep.equal({
              errors: {
                token: ["is missing"],
              },
            });
          });
        });
      });
    });

    context("valid scenarios for endpoint /api/articles", () => {
      Cypress._.each(["tag", "author", "favorited"], ($field) => {
        // FIXME: The API return a worng status code for a http GET method
        it(`should be able to get articles by given ${$field} param`, () => {
          cy.get("@authToken").then((authToken) => {
            cy.createArticle(authToken).then((response) => {
              const article: ArticleResponse = response.body;

              const param = {
                tag: article.tagList[0],
                author: article.author.username,
              }[$field];

              cy.getRequest({
                url: "/api/articles",
                headers: {
                  Authorization: `Bearer ${authToken}`,
                },
                qs: { [$field]: param },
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
                    expect(article).to.have.data(property, value);
                  }
                }
              });
            });
          });
        });
      });

      it("shuold be able to get articles by offset", () => {
        cy.get("@authToken").then((authToken) => {
          cy.createArticle(authToken).then((response) => {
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
                  expect(article).to.have.data(property, value);
                }
              }
            });
          });
        });
      });

      it("shuold be able to get articles by limit", () => {
        cy.get("@authToken").then((authToken) => {
          cy.createArticle(authToken).then((response) => {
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

      it("shuold be able to get articles by limit and offset", () => {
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
    });
  });
});
