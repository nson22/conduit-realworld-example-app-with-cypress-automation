import {
  ArticleRequest,
  ArticleResponse,
  createArticle,
} from "../../fixtures/article";
import Ajv from "ajv";
import { articleSchema } from "../../fixtures/schemas/article-schema";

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
        cy.getRequest({
          url: "/api/articles/feed",
          headers: {
            Authorization: `Bearer ${authToken}`,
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

    it("should not be retrive data with an invalid param", () => {
      cy.get("@authToken").then((authToken) => {
        cy.getRequest({
          url: "/api/articles/feed",
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
          qs: {
            otherParam: "-1",
          },
        }).then((response) => {
          expect(response.headers["content-type"]).to.include(
            "application/json",
          );
          expect(response.status).to.eq(422);
          expect(response.body).to.have.property("errors");
          expect(response.body).to.deep.equal({
            errors: {
              title: ["can't be blank"],
            },
          });
        });
      });
    });
  });

  context.only("valid scenarios for endpoint /api/articles/{slug}", () => {
    it("shuold be able to get articles by slug", () => {
      cy.get("@authToken").then((authToken) => {
        cy.createArticle(authToken).then((response) => {
          const slug = response.body.article.slug;

          cy.getRequest({
            url: "/api/articles",
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
            qs: { slug },
          }).then((response) => {
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.status).to.eq(200);

            const valid = articleSchema(response.body);
            expect(valid, ajv.errorsText(articleSchema.errors)).to.eq(true);

            const articles: ArticleResponse[] = response.body.articles;
            expect(articles).have.length.greaterThan(0);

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
