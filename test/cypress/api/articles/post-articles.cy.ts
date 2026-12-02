import {
  ArticleRequest,
  ArticleResponse,
  createArticle,
} from "../../fixtures/article";

describe("Articles API tests", () => {
  describe("endpoint POST /api/articles", () => {
    context("invalid scenarios for endpoint /api/articles", () => {
      beforeEach(() => {
        cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
          cy.login(EMAIL, PASSWORD).then((response) => {
            cy.wrap(response.body.user.token).as("authToken");
          });
        });
      });

      it("should able to block access without authentication", () => {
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

      it("should not be able to create article with same", () => {
        const article: ArticleRequest = createArticle();

        cy.get("@authToken").then((authToken) => {
          cy.postRequest({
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
              expect(response.body.error.title).to.eq(
                "Title already exists.. ",
              );
            });
        });
      });

      Cypress._.each(["title", "description", "body"], (field) => {
        it(`should not be able to create an article without ${field}`, () => {
          cy.get("@authToken").then((authToken) => {
            const article: ArticleRequest = createArticle();

            cy.postRequest({
              url: "/api/articles",
              headers: {
                Authorization: `Bearer ${authToken}`,
              },
              body: {
                article: {
                  title: field === "title" ? "" : article.title,
                  description:
                    field === "description" ? "" : article.description,
                  body: field === "body" ? "" : article.body,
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
                  [field]: ["can't be blank"],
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

      it("should be able to create an article", () => {
        cy.get("@authToken").then((authToken) => {
          const article: ArticleRequest = createArticle();
          cy.postRequest({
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
          }).then((response) => {
            const article = response.body.article as ArticleResponse;

            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.status).to.eq(201);
            expect(article).to.have.property("title", article.title);
            expect(article).to.have.property("slug", article.slug);
            expect(article).to.have.property(
              "description",
              article.description,
            );
            expect(article).to.have.property("body", article.body);
            expect(article).to.have.property("tagList", article.tagList);
            expect(article).to.have.property("createdAt", article.createdAt);
            expect(article).to.have.property("updatedAt", article.updatedAt);
            expect(article).to.have.property("favorited", article.favorited);
            expect(article).to.have.property(
              "favoritesCount",
              article.favoritesCount,
            );
            expect(article.author).to.have.property(
              "username",
              article.author.username,
            );
            expect(article.author).to.have.property("bio", article.author.bio);
            expect(article.author).to.have.property(
              "image",
              article.author.image,
            );
            expect(article.author).to.have.property(
              "following",
              article.author.following,
            );
          });
        });
      });
    });
  });
});
