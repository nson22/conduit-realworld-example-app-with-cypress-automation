import {
  ArticleRequest,
  ArticleResponse,
  createArticle,
} from "../../fixtures/article";

describe("Articles API tests", () => {
  beforeEach(() => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
      cy.login(EMAIL, PASSWORD).then((response) => {
        cy.wrap(response.body.user.token).as("authToken");
      });
    });
  });

  context("invalid scenarios for endpoint /api/articles", () => {
    it("Verify that unauthenticated requests are rejected.", () => {
      const article: ArticleRequest = createArticle();

      cy.postRequest({
        url: "/api/articles",
        body: {
          article: {
            title: article.title,
            description: article.description,
            body: article.body,
            tagList: article.tagList,
          },
        },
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

    it("Verify handling of duplicate data.", () => {
      const article: ArticleRequest = createArticle();

      cy.get("@authToken").then((authToken) => {
        cy.createArticle(authToken)
          .postRequest({
            url: "/api/articles",
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
            body: {
              article: {
                title: article.title,
                description: article.description,
                body: article.body,
                tagList: article.tagList,
              },
            },
          })
          .then((response) => {
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.status).to.eq(409);
            expect(response.body.error.title).to.eq("Title already exists.. ");
          });
      });
    });

    Cypress._.each(["title", "description", "body"], ($field) => {
      it(`Verify handling of unexpected errors (without ${$field}).`, () => {
        cy.get("@authToken").then((authToken) => {
          const article: ArticleRequest = createArticle();

          cy.postRequest({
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
                tagList: article.tagList,
              },
            },
          }).then((response) => {
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.status).to.eq(422);
            expect(response.body).to.deep.equal({
              errors: {
                [$field]: ["can't be blank"],
              },
            });
          });
        });
      });
    });
  });

  context("valid scenarios for endpoint /api/articles", () => {
    beforeEach(() => {
      cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
        cy.login(EMAIL, PASSWORD).then((response) => {
          cy.wrap(response.body.user.token).as("authToken");
        });
      });
    });

    it("Verify successful article creation.", () => {
      cy.get("@authToken").then((authToken) => {
        const article: ArticleRequest = createArticle();
        cy.postRequest({
          url: "/api/articles",
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
          body: {
            article: {
              title: `${article.title}`,
              description: article.description,
              body: article.body,
              tagList: article.tagList,
            },
          },
        }).then((response) => {
          const article = response.body.article as ArticleResponse;

          expect(response.headers["content-type"]).to.include(
            "application/json",
          );
          expect(response.status).to.eq(201);

          for (const [property, value] of Object.entries(article)) {
            expect(article).to.have.property(property, value);
          }
        });
      });
    });
  });
});
