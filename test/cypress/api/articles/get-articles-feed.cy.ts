describe("Testes da API de artigos", () => {
  beforeEach(() => {
    cy.env(["EMAIL", "PASSWORD"]).then(({ EMAIL, PASSWORD }) => {
      cy.login(EMAIL, PASSWORD).then((response) => {
        cy.wrap(response.body.user.token).as("authToken");
      });
    });
  });

  context("cenários inválidos do endpoint /api/articles/feed", () => {
    it("Verificar se requisições não autenticadas são rejeitadas.", () => {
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

    it("Verificar o tratamento de erros inesperados.", () => {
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

  context("cenários válidos do endpoint /api/articles/feed", () => {
    //TODO: Create seed data for articles and test the feed endpoint with valid data
    it("Verificar a listagem de artigos para requisições autenticadas.", () => {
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

    it("Verificar o limite de resultados por página.", () => {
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

    it("Verificar a paginação dos resultados.", () => {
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

    it("Verificar a paginação dos resultados (com limit e offset).", () => {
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
