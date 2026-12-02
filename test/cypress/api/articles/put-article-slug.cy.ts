import { ArticleResponse, createArticle } from "../../fixtures/article";
import Ajv from "ajv";
import { articleSchema } from "../../fixtures/schemas/article-schema";
import { faker } from "@faker-js/faker";
import { prototype } from "mocha";

const ajv = new Ajv({ allErrors: true });

describe("Articles API tests", () => {
  beforeEach(() => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
      cy.login(EMAIL, PASSWORD).then((response) => {
        cy.wrap(response.body.user.token).as("authToken");
      });
    });
  });

  context("invalid scenarios for endpoint /api/articles/{slug}", () => {
    it("should be able to block access without authentication", () => {
      cy.get("@authToken").then((authToken) => {
        cy.createArticle(authToken).then((response) => {
          const articles: ArticleResponse = response.body;

          const slug = articles.slug;

          cy.putRequest({
            url: `/api/articles/${encodeURIComponent(slug)}`,
            headers: {
              Authorization: ``,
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

    //FIXME: API raise an error 404 (Not found)  for the endpoint
    it("should be able to block upadate with resource not found", () => {
      cy.get("@authToken").then((authToken) => {
        cy.createArticle(authToken).then((response) => {
          const title = response.body.article.title;

          cy.putRequest({
            url: `/api/articles/${encodeURIComponent(title)}`,
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }).then((response) => {
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.status).to.eq(403);
            expect(response.body).to.deep.equal({
              errors: {
                resource: ["forbidden"],
              },
            });
          });
        });
      });
    });

    //FIXME: API returns message: Article not found
    it("should be able to block upadate with resource not found", () => {
      cy.get("@authToken").then((authToken) => {
        cy.createArticle(authToken).then((response) => {
          const title = response.body.article.title;

          cy.putRequest({
            url: `/api/articles/${encodeURIComponent(title)}`,
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }).then((response) => {
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.status).to.eq(404);
            expect(response.body).to.deep.equal({
              errors: {
                body: ["not found"],
              },
            });
          });
        });
      });
    });

    const requestBody = {
      slug: "",
      title: "",
      description: "",
      body: "",
      tagList: "",
      createdAt: "",
      updatedAt: "",
      favorited: "",
      favoritesCount: "",
      author: {
        username: "",
        bio: "",
        image: "",
        following: "",
      },
    };

    const { author, ...articleFields } = requestBody;
    const cases = [
      ...Object.entries(articleFields).map(([field, value]) => ({
        field,
        article: { [field]: value },
      })),
      ...Object.entries(author).map(([field, value]) => ({
        field: `author.${field}`,
        article: { author: { [field]: value } },
      })),
    ];

    for (const { field, article } of cases) {
      //FIXME: API raise an error 404 (Not found)  for the endpoint
      it(`should ignore an empty ${field} when updating an article`, () => {
        cy.get<string>("@authToken").then((authToken) => {
          cy.createArticle(authToken).then(
            ({ body: { article: original } }) => {
              const url = `/api/articles/${encodeURIComponent(original.slug)}`;
              const headers = { Authorization: `Bearer ${authToken}` };

              cy.getRequest({ url, headers }).then((current) => {
                expect(current.status).to.eq(200);
                cy.putRequest({
                  url,
                  headers,
                  body: { article },
                }).then((response) => {
                  expect(response.headers["content-type"]).to.include(
                    "application/json",
                  );
                  expect(response.status).to.eq(200);
                  expect(
                    Cypress._.get(response.body.article, field, ""),
                  ).to.deep.equal(
                    Cypress._.get(current.body.article, field, ""),
                  );
                });
              });
            },
          );
        });
      });
    }
  });

  context("valid scenarios for endpoint /api/articles/{slug}", () => {
    //FIXME: API raise an error 404 (Not found)  for the endpoint
    it("shuold be able to update articles by slug", () => {
      const updatedArticle = createArticle();

      cy.get("@authToken").then((authToken) => {
        cy.createArticle(authToken).then((response) => {
          const slug = response.body.article.slug;

          cy.putRequest({
            url: `/api/articles/${encodeURIComponent(slug)}`,
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
            body: {
              updatedArticle,
            },
          }).then((response) => {
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.status).to.eq(200);
            const valid = articleSchema(response.body);
            expect(valid, ajv.errorsText(articleSchema.errors)).to.eq(true);
            const articles: ArticleResponse[] = response.body.articles;

            expect(articles).length.greaterThan(0);

            //TODO: Need to add more validation after fix
          });
        });
      });
    });
  });
});
