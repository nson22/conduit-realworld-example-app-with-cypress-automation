describe("Articles API tests", () => {
  beforeEach(() => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
      cy.login(EMAIL, PASSWORD).then((response) => {
        cy.wrap(response.body.user.token).as("authToken");
      });
    });
  });

  context("invalid scenarios for endpoint /api/articles/feed", () => {
    it("Verify that unauthenticated requests are rejected.", () => {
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

    it("Verify handling of unexpected errors.", () => {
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
    //TODO: Create seed data for articles and test the feed endpoint with valid data
    it("Verify article listing for authenticated requests.", () => {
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

    it("Verify the results limit per page.", () => {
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

    it("Verify result pagination.", () => {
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

    it("Verify result pagination (with limit and offset).", () => {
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
