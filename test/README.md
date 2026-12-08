## Running the Tests

### Prerequisites

- [Node.js](https://nodejs.org/en/download/) `v18.11.0+` and npm
- [Git](https://git-scm.com/downloads)
- PostgreSQL (or another SQL database), only to run the tests against the local application

### Installation

1. Clone the repository and open the project folder.

   ```bash
   git clone https://github.com/nson22/conduit-realworld-example-app-with-cypress-automation.git
   cd conduit-realworld-example-app-with-cypress-automation
   ```

2. Install the application dependencies (backend and frontend) at the repository root.

   ```bash
   npm install
   ```

3. Install the test project dependencies in the `test` folder.

   ```bash
   cd test
   npm install
   ```

### Configuration

The test users are read from the `.env` file at the repository root, the same file the backend uses. Add these variables to it:

```bash
## Cypress test users (test/cypress_*.config.ts)
DEV_TEST_USERNAME=testuser
DEV_TEST_EMAIL=testuser@example.com
DEV_TEST_PASSWORD=password123

PROD_TEST_USERNAME=
PROD_TEST_EMAIL=
PROD_TEST_PASSWORD=
```

- `DEV_TEST_*`: the user for the local application. If these variables are missing, the local configuration uses the values shown above.
- `PROD_TEST_*`: the user for the deployed application.
- The user must already be registered in the environment under test, because the login tests and several API specs log in with it. Register it once through the **Sign up** page or with a `POST /api/users` request.

### Running against the local application

1. In the repository root, set up the database and start the application, as described in the [main README](../README.md#getting-started).

   ```bash
   npm run sqlz -- db:create
   npm run sqlz -- db:migrate
   npm run dev
   ```

   The frontend runs at `http://localhost:3000` and the API at `http://localhost:3001/api`. The frontend forwards `/api` requests to the API, so the tests use `http://localhost:3000` for both.

2. In the `test` folder, run one of the commands below.

   | Command | What it does |
   | --- | --- |
   | `npm run run:e2e:local` | Opens the Cypress runner with the local configuration (`cypress_dev.config.ts`). |
   | `npx cypress run --config-file cypress_dev.config.ts` | Runs all tests in headless mode with the local configuration. |

### Running against the deployed application

In the `test` folder, run one of the commands below. They use `cypress_prod.config.ts`, which points to `https://conduit-realworld-example-app.fly.dev`.

| Command | What it does |
| --- | --- |
| `npm run open:e2e:prod` | Opens the Cypress runner with the production configuration. |
| `npm run run:e2e:prod` | Runs all tests in headless mode with the production configuration. |

> :warning: The deployed frontend does not have the `data-cy` attributes that the Web tests use, so only the API tests pass against it. Run the Web tests against the local application.

### Running a single spec or folder

Add `--spec` to any `cypress run` command:

```bash
npx cypress run --config-file cypress_dev.config.ts --spec "cypress/api/users/**"
npx cypress run --config-file cypress_dev.config.ts --spec "cypress/e2e/pages/login/login.cy.ts"
```

## Design Pattern

The project uses **Custom Commands** instead of Page Objects. The reusable steps are registered as `cy.*` commands, and any spec can use them without importing classes.

- **API tests**
  - Generic request commands (`cy.getRequest`, `cy.postRequest`, `cy.putRequest`, `cy.patchRequest` and `cy.deleteRequest`) send the requests.
  - Setup commands (`cy.login`, `cy.createUser` and `cy.createArticle`) create the data each test needs through the API, so each test prepares its own data and does not depend on other tests.
- **Web tests**
  - Elements are selected with `cy.getByDataCy`, which looks for the `data-cy` attribute. These selectors stay stable when texts, CSS classes or the page layout change.
  - `cy.loginWithSession` logs in through the API and caches the session with `cy.session`, so a test that needs a logged-in user does not repeat the login form.
- **Test data**
  - The factories in `support/common/` (`createArticle` and `createUser`) generate new data with Faker on every run.
  - The ajv schemas in `support/common/schemas/` validate the structure of the API responses.
- **Organization**
  - API specs are grouped by resource and named after the HTTP method and endpoint they test, such as `post-articles.cy.ts` for `POST /api/articles`.
  - Web specs are grouped by page or feature.
- **TypeScript**: commands, factories and responses are typed. The `index.d.ts` files declare the custom commands, so the editor autocompletes them.

## Folder Structure

```text
test/
├── cypress/
│   ├── api/                          # API tests, one spec per endpoint
│   │   ├── articles/
│   │   │   ├── get-article-slug.cy.ts    # GET /api/articles/{slug}
│   │   │   ├── get-articles-feed.cy.ts   # GET /api/articles/feed
│   │   │   ├── get-articles.cy.ts        # GET /api/articles
│   │   │   ├── post-articles.cy.ts       # POST /api/articles
│   │   │   └── put-article-slug.cy.ts    # PUT /api/articles/{slug}
│   │   └── users/
│   │       ├── post-users-login.cy.ts    # POST /api/users/login
│   │       └── post-users.cy.ts          # POST /api/users
│   ├── e2e/                          # Web tests, grouped by page
│   │   └── pages/
│   │       ├── login/
│   │       │   └── login.cy.ts           # Login feature
│   │       └── signUp/
│   │           └── register.cy.ts        # Register feature
│   ├── support/
│   │   ├── api-commands/             # API custom commands and their types
│   │   │   ├── commands.ts
│   │   │   └── index.d.ts
│   │   ├── ui-commands/              # UI custom commands and their types
│   │   │   ├── commands.ts
│   │   │   └── index.d.ts
│   │   ├── common/                   # Test data factories and response schemas
│   │   │   ├── article.ts
│   │   │   ├── users.ts
│   │   │   └── schemas/
│   │   │       ├── article-schema.ts
│   │   │       └── user-schema.ts
│   │   └── e2e.ts                    # Loads the commands and plugins before every spec
│   └── reports/                      # HTML reports generated by mochawesome (not versioned)
├── cypress_dev.config.ts             # Local configuration (http://localhost:3000)
├── cypress_prod.config.ts            # Production configuration (fly.dev) with the report enabled
├── package.json                      # Test dependencies and npm scripts
├── tsconfig.json                     # TypeScript configuration for Cypress
└── README.md
```

## Plugins and Improvements

This section describes the plugins added to the test project and the improvements made beyond the base course project.

### Plugins

| Plugin | What it does in this project |
| --- | --- |
| [cypress-plugin-api](https://github.com/filiphric/cypress-plugin-api) | Shows each API request and response (method, URL, headers, body and status) inside the Cypress runner. `requestMode: true` applies this view to every `cy.request`, and `hideCredentials: true` hides tokens and passwords in the view. |
| [cypress-mochawesome-reporter](https://github.com/LironEr/cypress-mochawesome-reporter) | Generates an HTML report of the test run, with charts and embedded screenshots of failed tests, in `cypress/reports/`. It is enabled in `cypress_prod.config.ts`. |
| [@faker-js/faker](https://fakerjs.dev/) | Generates random test data, such as article titles, descriptions, bodies, tags and usernames, so each run uses new data and tests do not depend on each other. |
| [ajv](https://ajv.js.org/) | Validates API response bodies against JSON schemas, which checks the whole response contract (fields and types) and not only the status code. |
| [dotenv](https://github.com/motdotla/dotenv) | Loads the test user credentials from the `.env` file at the repository root, so no password is written in the code. |
| [TypeScript](https://www.typescriptlang.org/) | Specs, commands and data factories are written in TypeScript, with typed requests and responses (`ArticleRequest`, `ArticleResponse`, `UsersRequest` and `UsersResponse`). |

### Improvements

- **Custom commands for the API** (`cypress/support/api-commands/`): `getRequest`, `postRequest`, `putRequest`, `patchRequest` and `deleteRequest` wrap `cy.request` with the default settings. `login`, `createUser` and `createArticle` prepare test data through the API, without going through the UI.
- **Custom commands for the UI** (`cypress/support/ui-commands/`): `getByDataCy` selects elements by the `data-cy` attribute, and `loginWithSession` logs in through the API and caches the session with `cy.session`.
- **`data-cy` attributes in the frontend**: the forms, buttons, navbar links and feed tabs of the application received `data-cy` attributes. The Web tests use them as stable selectors that do not break when texts or CSS classes change.
- **Data factories and schemas** (`cypress/support/common/`): `createArticle` and `createUser` build request bodies with Faker, and `schemas/` holds the ajv schemas for articles and users.
- **Data-driven tests**: several API specs loop over lists of cases, such as each required field, each empty value and each filter parameter, to cover many variations without duplicating code.
- **Test cases in Gherkin**: every API and Web test case in this README is written as a Gherkin scenario (Given / When / Then).
- **Local and production configurations**: `cypress_dev.config.ts` runs against the local application (`http://localhost:3000`), and `cypress_prod.config.ts` runs against the deployed application (`https://conduit-realworld-example-app.fly.dev`).

### API Documentation with Swagger

Swagger UI lets you browse and test API endpoints in your browser.

1. Start the backend according to the project configuration.
2. Open `http://localhost:3001/api-docs`. The backend uses port 3001 by default (`PORT` in the `.env` file).

## Planning, desing and test analise for the API

### Articles Endpoints

#### Test Case

- **`GET /api/articles/feed`**: Returns a list of articles.

1. Verify that unauthenticated requests are rejected.

   ```gherkin
   Feature: Articles feed API
     As an API consumer
     I want the feed endpoint to require authentication
     So that only authenticated users can access their personal feed

     Scenario: Reject an unauthenticated request to the articles feed
       Given I do not have a valid authentication token
       When I send a GET request to "/api/articles/feed"
       Then the response status code should be 401
       And the response content type should be "application/json"
       And the response body should be:
         """
         { "errors": { "token": ["is missing"] } }
         """
   ```

2. Verify handling of unexpected errors.

   ```gherkin
   Scenario: Handle an unexpected error on the articles feed
     Given I am an authenticated user
     When I send a GET request to "/api/articles/feed" that causes an unexpected error
     Then the response status code should be 422
     And the response content type should be "application/json"
     And the response body should be:
       """
       { "errors": { "title": ["can't be blank"] } }
       """
   ```

3. Verify article listing for authenticated requests.

   ```gherkin
   Scenario: List the feed articles for an authenticated request
     Given I am an authenticated user
     When I send a GET request to "/api/articles/feed"
     Then the response status code should be 200
     And the response content type should be "application/json"
     And the response body should match the schema:
       """
       {
         "articles": [
           {
             "slug": "string",
             "title": "string",
             "description": "string",
             "body": "string",
             "tagList": ["string"],
             "createdAt": "DateTime",
             "updatedAt": "DateTime",
             "favorited": "boolean",
             "favoritesCount": "number",
             "author": {
               "username": "string",
               "bio": "string",
               "image": "string",
               "following": "boolean"
             }
           }
         ],
         "articlesCount": "number"
       }
       """
   ```

4. Verify the results limit per page.

   ```gherkin
   Scenario: Limit the number of feed articles per page
     Given I am an authenticated user
     When I send a GET request to "/api/articles/feed" with the query parameter "limit"
     Then the response status code should be 200
     And the response content type should be "application/json"
     And the response body should match the article list schema
     And the "articles" list should contain at most "limit" articles
   ```

5. Verify result pagination.

   ```gherkin
   Scenario: Paginate the feed articles
     Given I am an authenticated user
     When I send a GET request to "/api/articles/feed" with the query parameter "offset"
     Then the response status code should be 200
     And the response content type should be "application/json"
     And the response body should match the article list schema
   ```

6. Verify result pagination (with limit and offset).

   ```gherkin
   Scenario: Paginate the feed articles with limit and offset
     Given I am an authenticated user
     When I send a GET request to "/api/articles/feed" with the query parameters:
       | limit  | 5 |
       | offset | 0 |
     Then the response status code should be 200
     And the response content type should be "application/json"
     And the response body should match the article list schema
   ```

---

- **GET /api/articles**: Returns recent articles from the global feed.

### Test Cases

1. Verify that unauthenticated requests are rejected.

   ```gherkin
   Feature: Global articles API
     As an API consumer
     I want to list the most recent articles
     So that I can browse, filter and paginate the global feed

     Scenario: Reject an unauthenticated request to the global articles list
       Given I do not have a valid authentication token
       When I send a GET request to "/api/articles" with any of the optional query parameters:
         | limit     | The maximum number of articles to return. Defaults to 20.  |
         | offset    | The number of articles to skip before returning results.   |
         | tag       | Filters articles by a specific tag.                        |
         | author    | Filters articles by a specific author.                     |
         | favorited | Filters articles by the user who favorited them.           |
       Then the response status code should be 401
       And the response content type should be "application/json"
       And the response body should be:
         """
         { "errors": { "token": ["is missing"] } }
         """
   ```

2. Verify handling of unexpected errors.

   ```gherkin
   Scenario Outline: Handle an unexpected error when filtering by <param>
     Given I am an authenticated user
     When I send a GET request to "/api/articles" filtered by "<param>" that causes an unexpected error
     Then the response status code should be 422
     And the response content type should be "application/json"
     And the response body should be:
       """
       { "errors": { "title": ["can't be blank"] } }
       """

     Examples:
       | param     |
       | tag       |
       | author    |
       | favorited |
   ```

3. Verify article listing for authenticated requests.

   ```gherkin
   Scenario: List the global articles for an authenticated request
     Given I am an authenticated user
     And I have created an article
     When I send a GET request to "/api/articles" without query parameters
     Then the response status code should be 200
     And the response content type should be "application/json"
     And the response body should match the schema:
       """
       {
         "articles": [
           {
             "slug": "string",
             "title": "string",
             "description": "string",
             "body": "string",
             "tagList": ["string"],
             "createdAt": "DateTime",
             "updatedAt": "DateTime",
             "favorited": "boolean",
             "favoritesCount": "number",
             "author": {
               "username": "string",
               "bio": "string",
               "image": "string",
               "following": "boolean"
             }
           }
         ],
         "articlesCount": "number"
       }
       """
     And the "articles" list should contain at least 1 article
   ```

4. Verify filtering by tag.

   ```gherkin
   Scenario: Filter the global articles by tag
     Given I am an authenticated user
     And an article exists with a known tag
     When I send a GET request to "/api/articles" with the query parameter "tag" set to that tag
     Then the response status code should be 200
     And the response content type should be "application/json"
     And the response body should match the article list schema
     And every returned article should contain that tag in its "tagList"
   ```

5. Verify filtering by author.

   ```gherkin
   Scenario: Filter the global articles by author
     Given I am an authenticated user
     And an article exists from a known author
     When I send a GET request to "/api/articles" with the query parameter "author" set to that author's username
     Then the response status code should be 200
     And the response content type should be "application/json"
     And the response body should match the article list schema
     And every returned article should have that author
   ```

6. Verify filtering by the user who favorited the articles.

   ```gherkin
   Scenario: Filter the global articles by the user who favorited them
     Given I am an authenticated user
     And I have favorited an article
     When I send a GET request to "/api/articles" with the query parameter "favorited" set to my username
     Then the response status code should be 200
     And the response content type should be "application/json"
     And the response body should match the article list schema
     And the returned articles should include the article I favorited
   ```

7. Verify result pagination.

   ```gherkin
   Scenario: Paginate the global articles with offset
     Given I am an authenticated user
     And articles exist in the global feed
     When I send a GET request to "/api/articles" with the query parameter "offset"
     Then the response status code should be 200
     And the response content type should be "application/json"
     And the response body should match the article list schema
   ```

8. Verify the results limit per page.

   ```gherkin
   Scenario: Limit the number of global articles per page
     Given I am an authenticated user
     And articles exist in the global feed
     When I send a GET request to "/api/articles" with the query parameter "limit"
     Then the response status code should be 200
     And the response content type should be "application/json"
     And the response body should match the article list schema
     And the "articles" list should contain at most "limit" articles
   ```

9. Verify result pagination (with limit and offset).

   ```gherkin
   Scenario: Paginate the global articles with limit and offset
     Given I am an authenticated user
     And enough articles exist in the global feed
     When I send a GET request to "/api/articles" with the query parameters:
       | limit  | a number from 1 to 10 |
       | offset | a number from 1 to 10 |
     Then the response status code should be 200
     And the response content type should be "application/json"
     And the response body should match the article list schema
     And the "articles" list should contain exactly "limit" articles
   ```

---

- **POST /api/articles**: Creates a new article.

1. Verify that unauthenticated requests are rejected.

   ```gherkin
   Feature: Create article API
     As an author
     I want to publish new articles
     So that other users can read them

     Scenario: Reject an unauthenticated article creation
       Given I do not have a valid authentication token
       When I send a POST request to "/api/articles" with the body:
         """
         {
           "article": {
             "title": "string",
             "description": "string",
             "body": "string",
             "tagList": ["string"]
           }
         }
         """
       Then the response status code should be 401
       And the response content type should be "application/json"
       And the response body should be:
         """
         { "errors": { "token": ["is missing"] } }
         """
   ```

2. Verify handling of unexpected errors.

   ```gherkin
   Scenario Outline: Reject an article with an empty <field>
     Given I am an authenticated user
     When I send a POST request to "/api/articles" with an empty "<field>" and the other fields filled in
     Then the response status code should be 422
     And the response content type should be "application/json"
     And the response body should be:
       """
       { "errors": { "<field>": ["can't be blank"] } }
       """

     Examples:
       | field       |
       | title       |
       | description |
       | body        |
   ```

3. Verify handling of duplicate data.

   ```gherkin
   Scenario: Reject a duplicate article
     Given I am an authenticated user
     And I have already created an article
     When I send a POST request to "/api/articles" with the same data:
       """
       {
         "article": {
           "title": "string",
           "description": "string",
           "body": "string",
           "tagList": ["string"]
         }
       }
       """
     Then the response status code should be 409
     And the response content type should be "application/json"
     And the response body should be:
       """
       { "errors": { "username": ["has already been taken"] } }
       """
   ```

4. Verify successful article creation.

   ```gherkin
   Scenario: Create an article successfully
     Given I am an authenticated user
     When I send a POST request to "/api/articles" with the body:
       """
       {
         "article": {
           "title": "string",
           "description": "string",
           "body": "string",
           "tagList": ["string"]
         }
       }
       """
     Then the response status code should be 201
     And the response content type should be "application/json"
     And the response body should match the schema:
       """
       {
         "article": {
           "slug": "string",
           "title": "string",
           "description": "string",
           "body": "string",
           "tagList": ["string"],
           "createdAt": "DateTime",
           "updatedAt": "DateTime",
           "favorited": "boolean",
           "favoritesCount": "number",
           "author": {
             "username": "string",
             "bio": "string",
             "image": "string",
             "following": "boolean"
           }
         }
       }
       """
   ```

---

- **GET /api/articles/{slug}**: Retrieves a specific article.

1. Verify that unauthenticated requests are rejected.

   ```gherkin
   Feature: Get article API
     As an API consumer
     I want to retrieve a single article by its slug
     So that I can read its content

     Scenario: Reject an unauthenticated request for an article
       Given I do not have a valid authentication token
       When I send a GET request to "/api/articles/{slug}"
       Then the response status code should be 404
       And the response content type should be "application/json"
       And the response body should be:
         """
         { "errors": { "resource": ["Not found"] } }
         """
   ```

2. Verify handling of unexpected errors.

   ```gherkin
   Scenario: Handle an unexpected error when retrieving an article
     Given I am an authenticated user
     When I send a GET request to "/api/articles/{slug}" that causes an unexpected error
     Then the response status code should be 422
     And the response content type should be "application/json"
     And the response body should be:
       """
       { "errors": { "title": ["can't be blank"] } }
       """
   ```

3. Verify successful article retrieval.

   ```gherkin
   Scenario: Retrieve an article successfully
     Given I am an authenticated user
     And an article exists with a known slug
     When I send a GET request to "/api/articles/{slug}" with that slug
     Then the response status code should be 200
     And the response content type should be "application/json"
     And the response body should match the schema:
       """
       {
         "article": {
           "slug": "string",
           "title": "string",
           "description": "string",
           "body": "string",
           "tagList": ["string"],
           "createdAt": "DateTime",
           "updatedAt": "DateTime",
           "favorited": "boolean",
           "favoritesCount": "number",
           "author": {
             "username": "string",
             "bio": "string",
             "image": "string",
             "following": "boolean"
           }
         }
       }
       """
   ```

---

- **PUT /api/articles/{slug}**: Updates a specific article.

1. Verify that unauthenticated requests are rejected.

   ```gherkin
   Feature: Update article API
     As an author
     I want to update my articles
     So that I can keep their content correct

     Scenario: Reject an unauthenticated article update
       Given I do not have a valid authentication token
       And an article exists with a known slug
       When I send a PUT request to "/api/articles/{slug}" with the body:
         """
         {
           "article": {
             "title": "string",
             "description": "string",
             "body": "string"
           }
         }
         """
       Then the response status code should be 401
       And the response content type should be "application/json"
       And the response body should be:
         """
         { "errors": { "token": ["is missing"] } }
         """
   ```

2. Verify handling of an invalid article identifier.

   ```gherkin
   Scenario: Reject an update with an invalid article identifier
     Given I am an authenticated user
     When I send a PUT request to "/api/articles/{slug}" with an invalid slug and the body:
       """
       {
         "article": {
           "title": "string",
           "description": "string",
           "body": "string",
           "tagList": ["string"]
         }
       }
       """
     Then the response status code should be 403
     And the response content type should be "application/json"
     And the response body should be:
       """
       { "errors": { "resource": ["forbidden"] } }
       """
   ```

3. Verify handling of missing data.

   ```gherkin
   Scenario: Reject an update of an article that does not exist
     Given I am an authenticated user
     When I send a PUT request to "/api/articles/{slug}" with a slug that does not exist and the body:
       """
       {
         "article": {
           "title": "string",
           "description": "string",
           "body": "string",
           "tagList": ["string"]
         }
       }
       """
     Then the response status code should be 404
     And the response content type should be "application/json"
     And the response body should be:
       """
       { "errors": { "article": ["not found"] } }
       """
   ```

4. Verify handling of unexpected errors.

   ```gherkin
   Scenario: Handle an unexpected error when updating an article
     Given I am an authenticated user
     And an article exists with a known slug
     When I send a PUT request to "/api/articles/{slug}" that causes an unexpected error
     Then the response status code should be 422
     And the response content type should be "application/json"
     And the response body should be:
       """
       { "errors": { "title": ["can't be blank"] } }
       """
   ```

5. Verify successful article updates with empty fields.

   ```gherkin
   Scenario Outline: Preserve <field> when it is sent as an empty string
     Given I am an authenticated user
     And I have created an article for the test
     When I send a PUT request to "/api/articles/{slug}" with "<field>" set to an empty string
     Then the response status code should be 200
     And the response content type should be "application/json"
     And the response body should match the single article schema
     And the value of "<field>" should be the same as before the update

     Examples:
       | field            |
       | slug             |
       | title            |
       | description      |
       | body             |
       | tagList          |
       | createdAt        |
       | updatedAt        |
       | favorited        |
       | favoritesCount   |
       | author.username  |
       | author.bio       |
       | author.image     |
       | author.following |
   ```

6. Verify successful article updates.

   ```gherkin
   Scenario: Update an article successfully
     Given I am an authenticated user
     And I have created an article
     When I send a PUT request to "/api/articles/{slug}" with the body:
       """
       {
         "article": {
           "title": "string",
           "description": "string",
           "body": "string"
         }
       }
       """
     Then the response status code should be 200
     And the response content type should be "application/json"
     And the response body should match the schema:
       """
       {
         "article": {
           "slug": "string",
           "title": "string",
           "description": "string",
           "body": "string",
           "tagList": ["string"],
           "createdAt": "DateTime",
           "updatedAt": "DateTime",
           "favorited": "boolean",
           "favoritesCount": "number",
           "author": {
             "username": "string",
             "bio": "string",
             "image": "string",
             "following": "boolean"
           }
         }
       }
       """
   ```

---

- **DELETE /api/articles/{slug}**: Deletes a specific article.

These cases are documented and are awaiting Cypress automation.

1. Verify that unauthenticated requests are rejected.

   ```gherkin
   Feature: Delete article API
     As an author
     I want to delete my articles
     So that they are no longer published

     Scenario: Reject an unauthenticated article deletion
       Given I do not have a valid authentication token
       When I send a DELETE request to "/api/articles/{slug}"
       Then the response status code should be 401
       And the response content type should be "application/json"
       And the response body should be:
         """
         { "errors": { "token": ["is missing"] } }
         """
   ```

2. Verify handling of an invalid article identifier.

   ```gherkin
   Scenario: Reject a deletion with an invalid article identifier
     Given I am an authenticated user
     When I send a DELETE request to "/api/articles/{slug}" with an invalid slug
     Then the response status code should be 403
     And the response content type should be "application/json"
     And the response body should be:
       """
       { "errors": { "resource": ["forbidden"] } }
       """
   ```

3. Verify handling of missing data.

   ```gherkin
   Scenario: Reject a deletion of an article that does not exist
     Given I am an authenticated user
     When I send a DELETE request to "/api/articles/{slug}" with a slug that does not exist
     Then the response status code should be 404
     And the response content type should be "application/json"
     And the response body should be:
       """
       { "errors": { "article": ["not found"] } }
       """
   ```

4. Verify handling of article deletion errors.

   ```gherkin
   Scenario: Handle an unexpected error when deleting an article
     Given I am an authenticated user
     When I send a DELETE request to "/api/articles/{slug}" that causes an unexpected error
     Then the response status code should be 422
     And the response content type should be "application/json"
     And the response body should be:
       """
       { "errors": { "title": ["can't be blank"] } }
       """
   ```

5. Verify successful article deletion.

   ```gherkin
   Scenario: Delete an article successfully
     Given I am an authenticated user
     And I have created an article
     When I send a DELETE request to "/api/articles/{slug}" with that article's slug
     Then the response status code should be 204
     And the response body should be empty
   ```

---

### Users Endpoints

#### Test Cases

- **POST /api/users**: Registers a user.

1. Verify that registration rejects an already registered user.

   ```gherkin
   Feature: User registration API
     As a new visitor
     I want to register an account through the API
     So that I can authenticate and use the application

     Scenario: Reject the registration of an already registered user
       Given a user is already registered with the username "existing-user"
       When I send a POST request to "/api/users" with the body:
         """
         {
           "user": {
             "username": "existing-user",
             "email": "existing@example.com",
             "password": "example-password"
           }
         }
         """
       Then the response status code should be 409
       And the response content type should be "application/json"
       And the response body should be:
         """
         { "errors": { "username": ["has already been taken"] } }
         """
   ```

2. Verify that registration rejects an already registered user.

   ```gherkin
   Scenario: Handle an unexpected error when registering an already registered user
     Given a user is already registered with the username "existing-user"
     When I send a POST request to "/api/users" with the body:
       """
       {
         "user": {
           "username": "existing-user",
           "email": "existing@example.com",
           "password": "example-password"
         }
       }
       """
     Then the response status code should be 422
     And the response content type should be "application/json"
     And the response body should be:
       """
       { "errors": { "username": ["has already been taken"] } }
       """
   ```

3. Verify successful registration for a new user.

   ```gherkin
   Scenario: Register a new user successfully
     Given no user is registered with the email "new@example.com"
     When I send a POST request to "/api/users" with the body:
       """
       {
         "user": {
           "username": "new-user",
           "email": "new@example.com",
           "password": "example-password"
         }
       }
       """
     Then the response status code should be 201
     And the response content type should be "application/json"
     And the response body should be:
       """
       {
         "user": {
           "username": "new-user",
           "email": "new@example.com",
           "token": "example-token",
           "image": null,
           "bio": null
         }
       }
       """
   ```

4. Verify that registration rejects a request without `username`

   ```gherkin
   Scenario: Reject a registration without username
     When I send a POST request to "/api/users" without the "username" field
     Then the response status code should be 422
     And the response content type should be "application/json"
     And the response body should be:
       """
       { "body": ["A username is required"] }
       """
   ```

5. Verify that registration rejects a request without `email`

   ```gherkin
   Scenario: Reject a registration without email
     When I send a POST request to "/api/users" without the "email" field
     Then the response status code should be 422
     And the response content type should be "application/json"
     And the response body should be:
       """
       { "body": ["A email is required"] }
       """
   ```

6. Verify that registration rejects a request without `password`

   ```gherkin
   Scenario: Reject a registration without password
     When I send a POST request to "/api/users" without the "password" field
     Then the response status code should be 422
     And the response content type should be "application/json"
     And the response body should be:
       """
       { "body": ["A password is required"] }
       """
   ```

7. Verify a new user registration

   ```gherkin
   Scenario: Verify a new user registration
     When I send a POST request to "/api/users" with the body:
       """
       {
         "user": {
           "username": "string",
           "email": "string",
           "password": "string"
         }
       }
       """
     Then the response status code should be 404
     And the response content type should be "application/json"
     And the response body should match the schema:
       """
       {
         "user": {
           "email": "string",
           "username": "string",
           "bio": "string",
           "image": "string",
           "token": "string"
         }
       }
       """
   ```

---

- **POST /api/users/login**: Authenticates a user.

1. Verify that login rejects an unrecognized email address.

   ```gherkin
   Feature: User login API
     As a registered user
     I want to authenticate through the API
     So that I receive a token to access protected resources

     Scenario: Reject a login with an unrecognized email address
       Given no user is registered with the email "unknown@example.com"
       When I send a POST request to "/api/users/login" with the body:
         """
         {
           "user": {
             "email": "unknown@example.com",
             "password": "example-password"
           }
         }
         """
       Then the response status code should be 404
       And the response content type should be "application/json"
       And the response body should be:
         """
         { "errors": { "body": ["Email not found sign in first"] } }
         """
   ```

2. Verify that login rejects an unrecognized password.

   ```gherkin
   Scenario: Reject a login with an unrecognized password
     When I send a POST request to "/api/users/login" with the body:
       """
       {
         "user": {
           "email": "unknown@example.com",
           "password": "example-password"
         }
       }
       """
     Then the response status code should be 404
     And the response content type should be "application/json"
     And the response body should be:
       """
       { "errors": { "body": ["Email not found sign in first"] } }
       """
   ```

3. Verify successful login with valid credentials.

   ```gherkin
   Scenario: Log in successfully with valid credentials
     Given a user is registered with the email "existing@example.com" and the password "example-password"
     When I send a POST request to "/api/users/login" with the body:
       """
       {
         "user": {
           "email": "existing@example.com",
           "password": "example-password"
         }
       }
       """
     Then the response status code should be 200
     And the response content type should be "application/json"
     And the response body should be:
       """
       {
         "user": {
           "username": "existing-user",
           "email": "existing@example.com",
           "token": "example-token",
           "image": null,
           "bio": null
         }
       }
       """
   ```

4. Verify successful login for multiple users.

   ```gherkin
   Scenario: Log in successfully with each account from the credentials fixture
     Given the credentials fixture contains several registered accounts
     When I send a POST request to "/api/users/login" for each account
     Then the response status code should be 200 for each login
     And the response content type should be "application/json"
     And each response body should contain the logged-in user's data and token
   ```

---

- **GET /api/user**: Returns the authenticated user. The login spec checks this response after successful login with both the configured account and the fixture accounts.

1. Verify retrieval of the current user after login.

   ```gherkin
   Feature: Current user API
     As an authenticated user
     I want to retrieve my own data
     So that the application knows who is logged in

     Scenario: Retrieve the current user after login
       Given I have logged in and received a JWT token
       When I send a GET request to "/api/user" without a body and with the header:
         | Authorization | Token <jwt> |
       Then the response status code should be 200
       And the response content type should be "application/json"
       And the response body should match the schema:
         """
         {
           "user": {
             "username": "string",
             "email": "user@example.com",
             "token": "string",
             "image": null,
             "bio": null
           }
         }
         """
   ```

## Planning, desing and test analise for the Web

### Login Feature

#### Test Case

1.  Verify successful login with valid credentials

    ```gherkin
    Feature: Login
      As a registered user
      I want to sign in with my credentials
      So that I can access my personal feed

      Scenario: Successful login with valid credentials
        Given I am a registered user with a valid email and password
        And I am on the home page
        When I click the "Sign in" link in the navbar
        And I fill in the email field with my registered email
        And I fill in the password field with my password
        And I click the "Sign in" button
        Then I should be logged in
        And the "Your Feed" tab should be displayed and active
    ```

2.  Verify rejects login with invalid credentials

    ```gherkin
    Scenario: Reject login with invalid credentials
      Given I am on the home page
      When I click the "Sign in" link in the navbar
      And I fill in the email field with an unregistered email
      And I fill in the password field with an invalid password
      And I click the "Sign in" button
      Then I should not be logged in
      And I should see the error message "Email not found sign in first"
    ```

3.  Verify rejects login with valid email and invalid password

    ```gherkin
    Scenario: Reject login with a valid email and an invalid password
      Given I am a registered user
      And I am on the home page
      When I click the "Sign in" link in the navbar
      And I fill in the email field with my registered email
      And I fill in the password field with an incorrect password
      And I click the "Sign in" button
      Then I should not be logged in
      And I should see the error message "Wrong email/password combination"
    ```

4.  Verify rejects login with invalid email and valid password

    ```gherkin
    Scenario: Reject login with an invalid email and a valid password
      Given I am a registered user
      And I am on the home page
      When I click the "Sign in" link in the navbar
      And I fill in the email field with an unregistered email
      And I fill in the password field with my password
      And I click the "Sign in" button
      Then I should not be logged in
      And I should see the error message "Email not found sign in first"
    ```

5.  Verify rejects login with empty email and empty password values

    ```gherkin
    Scenario: Reject login with empty email and empty password
      Given I am on the home page
      When I click the "Sign in" link in the navbar
      And I leave the email field empty
      And I leave the password field empty
      And I click the "Sign in" button
      Then the form should not be submitted
      And the email field should display a required field validation message
    ```

6.  Verify rejects login with valid email and empty password

    ```gherkin
    Scenario: Reject login with a valid email and an empty password
      Given I am a registered user
      And I am on the home page
      When I click the "Sign in" link in the navbar
      And I fill in the email field with my registered email
      And I leave the password field empty
      And I click the "Sign in" button
      Then the form should not be submitted
      And the password field should display a required field validation message
    ```

### Register Feature

#### Test Case

1.  Verify if new user can be registered

    ```gherkin
    Feature: Register
      As a new visitor
      I want to create an account
      So that I can access the application as an authenticated user

      Scenario: Successful registration of a new user
        Given I am on the home page
        When I click the "Sign up" link in the navbar
        And I fill in the username field with a unique username
        And I fill in the email field with a unique email
        And I fill in the password field with a valid password
        And I click the "Sign up" button
        Then I should be registered and logged in
        And I should be redirected to the home page
        And the "Your Feed" tab should be displayed and active
    ```

2.  Verify if user is already registered for sign up

    ```gherkin
    Scenario: Reject registration with an already registered email
      Given a user is already registered with my email
      And I am on the home page
      When I click the "Sign up" link in the navbar
      And I fill in the username field with a new username
      And I fill in the email field with the already registered email
      And I fill in the password field with a valid password
      And I click the "Sign up" button
      Then I should not be registered
      And I should see the error message "Email already exists.. try logging in"
    ```

3.  Verify rejects sign up with empty username

    ```gherkin
    Scenario: Reject registration with an empty username
      Given I am on the home page
      When I click the "Sign up" link in the navbar
      And I leave the username field empty
      And I fill in the email field with a valid email
      And I fill in the password field with a valid password
      And I click the "Sign up" button
      Then the form should not be submitted
      And the username field should display a required field validation message
    ```

4.  Verify rejects sign up with empty email

    ```gherkin
    Scenario: Reject registration with an empty email
      Given I am on the home page
      When I click the "Sign up" link in the navbar
      And I fill in the username field with a valid username
      And I leave the email field empty
      And I fill in the password field with a valid password
      And I click the "Sign up" button
      Then the form should not be submitted
      And the email field should display a required field validation message
    ```

5.  Verify rejects sign up with empty password

    ```gherkin
    Scenario: Reject registration with an empty password
      Given I am on the home page
      When I click the "Sign up" link in the navbar
      And I fill in the username field with a valid username
      And I fill in the email field with a valid email
      And I leave the password field empty
      And I click the "Sign up" button
      Then the form should not be submitted
      And the password field should display a required field validation message
    ```
