describe("Articles API tests", () => {
  describe("endpoint GET /api/articles/feed", () => {
    context("invalid scenarios for endpoint /api/articles/feed", () => {
      beforeEach(() => {
        cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
          cy.login(EMAIL, PASSWORD).then((response) => {
            cy.wrap(response.body.user.token).as("authToken");
          });
        });
      });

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

    context("valid scenarios for endpoint /api/articles/feed", () => {
      beforeEach(() => {
        cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
          cy.login(EMAIL, PASSWORD).then((response) => {
            cy.wrap(response.body.user.token).as("authToken");
          });
        });
      });

      //TODO: Create seed data for articles and test the feed endpoint with valid data
      it("should be able to return articles feed for authenticated user", () => {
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
            expect(response.status).to.eq(200);
            expect(response.body).to.have.property("articles");
            expect(response.body).to.have.property("articlesCount");
          });
        });
      });

      it("should be able to return articles feed with limit", () => {
        cy.get("@authToken").then((authToken) => {
          cy.getRequest({
            url: "/api/articles/feed",
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
            qs: {
              limit: 5,
              offset: 0,
            },
          }).then((response) => {
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.status).to.eq(200);
            expect(response.body).to.have.property("articles");
            expect(response.body).to.have.property("articlesCount");
          });
        });
      });

      it("should be able to return articles feed with offset", () => {
        cy.get("@authToken").then((authToken) => {
          cy.getRequest({
            url: "/api/articles/feed",
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
            qs: {
              limit: 5,
              offset: 0,
            },
          }).then((response) => {
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.status).to.eq(200);
            expect(response.body).to.have.property("articles");
            expect(response.body).to.have.property("articlesCount");
          });
        });
      });

      it("should be able to return articles feed with limit and offset", () => {
        cy.get("@authToken").then((authToken) => {
          cy.getRequest({
            url: "/api/articles/feed",
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
            qs: {
              limit: 5,
              offset: 0,
            },
          }).then((response) => {
            expect(response.headers["content-type"]).to.include(
              "application/json",
            );
            expect(response.status).to.eq(200);
            expect(response.body).to.have.property("articles");
            expect(response.body).to.have.property("articlesCount");
          });
        });
      });
    });
  });
});
