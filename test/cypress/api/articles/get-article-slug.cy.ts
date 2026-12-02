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

  context("invalid scenarios for endpoint /api/articles", () => {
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

  context("valid scenarios for endpoint /api/articles", () => {});
});
