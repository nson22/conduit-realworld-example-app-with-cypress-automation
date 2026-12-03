# Backend

## Backend Update

This backend update builds on the [realworld-example-app](https://github.com/gothinkster/realworld-example-app) project. It adds automated Cypress tests and updates the documentation to meet the project requirements.

## API Documentation with Swagger

Swagger UI lets you browse and test API endpoints in your browser.

### Accessing Swagger UI

1. Start the backend according to the project configuration.
2. Open `http://localhost:<port>/api-docs` and replace `<port>` with the backend port. If Swagger uses a different path, open the URL specified in the application configuration.

## Project API Tests

The article retrieval and update specs currently contain `.only` selectors, which limit the cases Cypress runs in those files.

### Articles Endpoints

#### Test Case

<details>
<summary>Test case details</summary>

- **`GET /api/articles/feed`**: Returns a list of articles.

1. Verify that unauthenticated requests are rejected.
   - Status code: `401 Unauthorized`
   - Params:
     - `limit`: number (optional) - The maximum number of articles to return. Defaults to 20.
     - `offset`: number (optional) - The number of articles to skip before returning results. Defaults to 0.
   - Response:
     `Content-type/application/json`
     ```json
     { "errors": { "token": ["is missing"] } }
     ```
2. Verify handling of unexpected errors.
   - Status code: `422 Unprocessable Entity`
   - Response format: `Content-type/application/json`.
   - Error response:
     ```json
     { "errors": { "title": ["can't be blank"] } }
     ```
3. Verify article listing for authenticated requests.
   - Status code: `200 OK`
   - Response format: `Content-type/application/json`.
   - Success response:
     ```json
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
     ```
4. Verify the results limit per page.
   - Status code: `200 OK`
   - Response format: `Content-type/application/json`.
   - Success response:
     ```json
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
     ```
5. Verify result pagination.
   - Status code: `200 OK`
   - Response format: `Content-type/application/json`.
   - Success response:
     ```json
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
     ```

6. Verify result pagination (with limit and offset).
   - Status code: `200 OK`
   - Response format: `Content-type/application/json`.
   - Request parameters:
     - `limit`: number - Test value is 5.
     - `offset`: number - Test value is 0.
   - Success response:
     ```json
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
     ```

---

- **GET /api/articles**: Returns recent articles from the global feed.

### Test Cases

1. Verify that unauthenticated requests are rejected.
   - Status code: `401 Unauthorized`
   - Response format: `Content-type/application/json`.
   - Request parameters:
     - `limit`: number (optional) - The maximum number of articles to return. Defaults to 20.
     - `offset`: number (optional) - The number of articles to skip before returning results. Defaults to 0.
     - `tag`: string (optional) - Filters articles by a specific tag.
     - `author`: string (optional) - Filters articles by a specific author.
     - `favorited`: string (optional) - Filters articles by the user who favorited them.
   - Error response:
     ```json
     { "errors": { "token": ["is missing"] } }
     ```
2. Verify handling of unexpected errors.
   - Status code: `422 Unprocessable Entity`
   - Response format: `Content-type/application/json`.
   - Request parameters:
     - `limit`: number (optional) - The maximum number of articles to return. Defaults to 20.
     - `offset`: number (optional) - The number of articles to skip before returning results. Defaults to 0.
     - `tag`: string (optional) - Filters articles by a specific tag.
     - `author`: string (optional) - Filters articles by a specific author.
     - `favorited`: string (optional) - Filters articles by the user who favorited them.
   - Error response:
     ```json
     { "errors": { "title": ["can't be blank"] } }
     ```
   - The Cypress spec generates `tag`, `author`, and `favorited` variants. All three send the same authenticated request body and assert `422` with a missing-token error.
3. Verify article listing for authenticated requests.
   - Status code: `200 OK`
   - The Cypress test creates an article, sends an authenticated request without query parameters, validates the response schema, and expects at least one article.
   - Response format: `Content-type/application/json`.
   - Request parameters:
     - `limit`: number (optional) - The maximum number of articles to return. Defaults to 20.
     - `offset`: number (optional) - The number of articles to skip before returning results. Defaults to 0.
     - `tag`: string (optional) - Filters articles by a specific tag.
     - `author`: string (optional) - Filters articles by a specific author.
     - `favorited`: string (optional) - Filters articles by the user who favorited them.
   - Success response:
   ```json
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
   ```
4. Verify filtering by tag.
   - Status code: `200 OK`
   - Response format: `Content-type/application/json`.
   - Request parameters:
     - `tag`: string (optional) - Filters articles by a specific tag.
   - Success response:
   ```json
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
   ```
5. Verify filtering by author.
   - Status code: `200 OK`
   - Response format: `Content-type/application/json`.
   - Request parameters:
     - `author`: string (optional) - Filters articles by a specific author.
   - Success response:
   ```json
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
   ```
6. Verify filtering by the user who favorited the articles.
   - Status code: `200 OK`
   - Response format: `Content-type/application/json`.
   - Request parameters:
     - `favorited`: string (optional) - Filters articles by the user who favorited them.
   - Success response:
   ```json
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
   ```
7. Verify result pagination.
   - Status code: `200 OK`
   - Response format: `Content-type/application/json`.
   - Request parameters:
     - `offset`: number (optional) - The number of articles to skip before returning results. Defaults to 0.
   - Success response:
   ```json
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
   ```
8. Verify the results limit per page.
   - Status code: `200 OK`
   - Response format: `Content-type/application/json`.
   - Request parameters:
     - `limit`: number (optional) - The maximum number of articles to return. Defaults to 20.
   - Success response:

   ```json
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
   ```

9. Verify result pagination (with limit and offset).
   - Status code: `200 OK`
   - Response format: `Content-type/application/json`.
   - Request parameters:
     - `limit`: number - Test value is a number from 1 to 10.
     - `offset`: number - Test value is a number from 1 to 10.
   - Success response:

   ```json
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
   ```

   - Verify that the response matches the article list schema and that `articles` contains exactly `limit` entries.

---

- **POST /api/articles**: Creates a new article.

1. Verify that unauthenticated requests are rejected.
   - Status code: `401 Unauthorized`
   - Response format: `Content-type/application/json`.
   - Request body:
     ```json
     {
       "article": {
         "title": "string",
         "description": "string",
         "body": "string",
         "tagList": ["string"]
       }
     }
     ```
   - Error response:
     ```json
     { "errors": { "token": ["is missing"] } }
     ```
2. Verify handling of unexpected errors.
   - Status code: `422 Unprocessable Entity`
   - Response format: `Content-type/application/json`.
   - Request body:
     ```json
     {
       "article": {
         "title": "",
         "description": "string",
         "body": "string",
         "tagList": ["string"]
       }
     }
     ```
   - Error response:
     ```json
     { "errors": { "title": ["can't be blank"] } }
     ```
   - Test variations:
     - Repeat with an empty `description` and an empty `body`. Expect the same error under the corresponding field name.
3. Verify handling of duplicate data.
   - Status code: `409 Conflict`
   - Response format: `Content-type/application/json`.
   - Request body:
     ```json
     {
       "article": {
         "title": "string",
         "description": "string",
         "body": "string",
         "tagList": ["string"]
       }
     }
     ```
   - Error response:
     ```json
     { "errors": { "username": ["has already been taken"] } }
     ```
4. Verify successful article creation.
   - Status code: `201 Created`
   - Response format: `Content-type/application/json`.
   - Request body:
     ```json
     {
       "article": {
         "title": "string",
         "description": "string",
         "body": "string",
         "tagList": ["string"]
       }
     }
     ```
   - Success response:
     ```json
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
     ```

---

- **GET /api/articles/{slug}**: Retrieves a specific article.

1. Verify that unauthenticated requests are rejected.
   - Status code: `404 Not Found`
   - Response format: `Content-type/application/json`.
   - Error response:
     ```json
     { "errors": { "resource": ["Not found"] } }
     ```
2. Verify handling of unexpected errors.
   - Status code: `422 Unprocessable Entity`
   - Response format: `Content-type/application/json`.
   - Error response:
     ```json
     { "errors": { "title": ["can't be blank"] } }
     ```
3. Verify successful article retrieval.
   - Status code: `200 OK`
   - Response format: `Content-type/application/json`.
   - Request parameters:
     - `slug`: string (required) - The unique identifier of the article.
   - Success response:
     ```json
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
     ```

---

- **PUT /api/articles/{slug}**: Updates a specific article.

1. Verify that unauthenticated requests are rejected.
   - Status code: `401 Unauthorized`
   - Response format: `Content-type/application/json`.
   - Request body:
     ```json
     {
       "article": {
         "title": "string",
         "description": "string",
         "body": "string"
       }
     }
     ```
   - Error response:
     ```json
     { "errors": { "token": ["is missing"] } }
     ```
2. Verify handling of an invalid article identifier.
   - Status code: `403 Forbidden`
   - Response format: `Content-type/application/json`.
   - Request body:
     ```json
     {
       "article": {
         "title": "string",
         "description": "string",
         "body": "string",
         "tagList": ["string"]
       }
     }
     ```
   - Error response:
     ```json
     { "errors": { "resource": ["forbidden"] } }
     ```
3. Verify handling of missing data.
   - Status code: `404 Not Found`
   - Response format: `Content-type/application/json`.
   - Request body:
     ```json
     {
       "article": {
         "title": "string",
         "description": "string",
         "body": "string",
         "tagList": ["string"]
       }
     }
     ```
   - Error response:
     ```json
     { "errors": { "article": ["not found"] } }
     ```
4. Verify handling of unexpected errors.
   - Status code: `422 Unprocessable Entity`
   - Response format: `Content-type/application/json`.
   - Request body:
     ```json
     {
       "article": {
         "title": "string",
         "description": "string",
         "body": "string",
         "tagList": ["string"]
       }
     }
     ```
   - Error response:
     ```json
     { "errors": { "title": ["can't be blank"] } }
     ```
5. Verify successful article updates with empty fields.
   - Status code: `200 OK`
   - Response format: `Content-type/application/json`.
   - Request parameters:
     - `slug`: string (required) - The identifier of the article created for the test.
   - Request body:
     - Each Cypress case sends the same `{ requestBody }` payload, which contains empty strings for the fields listed below. The generated per-field payload is unused.
   - Success response:
     ```json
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
     ```
   - Test variations:
     - Compare each field before and after the update: `slug`, `title`, `description`, `body`, `tagList`, `createdAt`, `updatedAt`, `favorited`, `favoritesCount`, `author.username`, `author.bio`, `author.image`, and `author.following`.
6. Verify successful article updates.
   - Status code: `200 OK`
   - Response format: `Content-type/application/json`.
   - Request body:
     ```json
     {
       "article": {
         "title": "string",
         "description": "string",
         "body": "string"
       }
     }
     ```
   - Success response:
     ```json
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
     ```

---

- **DELETE /api/articles/{slug}**: Deletes a specific article.

These cases are documented and are awaiting Cypress automation.

1. Verify that unauthenticated requests are rejected.
   - Status code: `401 Unauthorized`
   - Response format: `Content-type/application/json`.
   - Request parameters:
     - `slug`: string (required) - The unique identifier of the article.
   - Error response:
     ```json
     { "errors": { "token": ["is missing"] } }
     ```
2. Verify handling of an invalid article identifier.
   - Status code: `403 Forbidden`
   - Response format: `Content-type/application/json`.
   - Request parameters:
     - `slug`: string (required) - The unique identifier of the article.
   - Error response:
     ```json
     { "errors": { "resource": ["forbidden"] } }
     ```
3. Verify handling of missing data.
   - Status code: `404 Not Found`
   - Response format: `Content-type/application/json`.
   - Request parameters:
     - `slug`: string (required) - The unique identifier of the article.
   - Error response:
     ```json
     { "errors": { "article": ["not found"] } }
     ```
4. Verify handling of article deletion errors.
   - Status code: `422 Unprocessable Entity`
   - Response format: `Content-type/application/json`.
   - Request parameters:
     - `slug`: string (required) - The unique identifier of the article.
   - Error response:
     ```json
     {
       "errors": {
         "title": ["can't be blank"]
       }
     }
     ```
5. Verify successful article deletion.
   - Status code: `204 No Content`
   - Request parameters:
     - `slug`: string (required) - The unique identifier of the article.
   - Error response:
     `plaintext
No content
`
     </details>

---

### Users Endpoints

#### Test Cases

<details>
<summary>Test case details</summary>

- **POST /api/users**: Registers a user.

1. Verify that registration rejects an already registered user.
   - Status code: `409 Conflict - resource already exists`
   - Response format: `application/json`
   - Request body:
     ```json
     {
       "user": {
         "username": "existing-user",
         "email": "existing@example.com",
         "password": "example-password"
       }
     }
     ```
   - Error response:
     ```json
     { "errors": { "username": ["has already been taken"] } }
     ```
2. Verify that registration rejects an already registered user.
   - Status code: `422 Unexpected error`
   - Response format: `application/json`
   - Request body:
     ```json
     {
       "user": {
         "username": "existing-user",
         "email": "existing@example.com",
         "password": "example-password"
       }
     }
     ```
   - Error response:
     ```json
     { "errors": { "username": ["has already been taken"] } }
     ```
3. Verify successful registration for a new user.
   - Status code: `201 Created`
   - Response format: `application/json`
   - Request body:
     ```json
     {
       "user": {
         "username": "new-user",
         "email": "new@example.com",
         "password": "example-password"
       }
     }
     ```
   - Success response:
     ```json
     {
       "user": {
         "username": "new-user",
         "email": "new@example.com",
         "token": "example-token",
         "image": null,
         "bio": null
       }
     }
     ```

4. Verify that registration rejects a request without `username`

- Status code: `422 Unexpected error`
- Response format: `application/json`
- Request body:
- Success response:

  ```json
  {
    "body": ["A username is required"]
  }
  ```

5. Verify that registration rejects a request without `email`

- Status code: `422 Unexpected error`
- Response format: `application/json`
- Request body:
- Success response:

  ```json
  {
    "body": ["A email is required"]
  }
  ```

6. Verify that registration rejects a request without `password`

- Status code: `422 Unexpected error`
- Response format: `application/json`
- Request body:
- Success response:

  ```json
  {
    "body": ["A password is required"]
  }
  ```

7. Verify a new user registration

- Status code: `404 Not Found`
- Response format: `application/json`
- Request body:

  ```json
  {
    "user": {
      "username": "string",
      "email": "string",
      "password": "string"
    }
  }
  ```

- Error response:
  ```json
  {
    "user": {
      "email": "string",
      "username": "string",
      "bio": "string",
      "image": "string",
      "token": "string"
    }
  }
  ```

---

- **POST /api/users/login**: Authenticates a user.

1. Verify that login rejects an unrecognized email address.
   - Status code: `404 Not Found`
   - Response format: `application/json`
   - Request body:
     ```json
     {
       "user": {
         "email": "unknown@example.com",
         "password": "example-password"
       }
     }
     ```
   - Error response:
     ```json
     { "errors": { "body": ["Email not found sign in first"] } }

2. Verify that login rejects an unrecognized password.
   - Status code: `404 Not Found`
   - Response format: `application/json`
   - Request body:
     ```json
     {
       "user": {
         "email": "unknown@example.com",
         "password": "example-password"
       }
     }
     ```
   - Error response:
     ```json
     { "errors": { "body": ["Email not found sign in first"] } }
     ```

2. Verify successful login with valid credentials.
   - Status code: `200 OK`
   - Response format: `application/json`
   - Request body:
     ```json
     {
       "user": {
         "email": "existing@example.com",
         "password": "example-password"
       }
     }
     ```
   - Success response:
     ```json
     {
       "user": {
         "username": "existing-user",
         "email": "existing@example.com",
         "token": "example-token",
         "image": null,
         "bio": null
       }
     }
     ```
3. Verify successful login for multiple users.
   - Status code: `200 OK` for each login.
   - Response format: `application/json`
   - Request body and success response: Use the examples in case 2 for each account in the credentials fixture.

---

- **GET /api/user**: Returns the authenticated user. The login spec checks this response after successful login with both the configured account and the fixture accounts.

1. Verify retrieval of the current user after login.
   - Status code: `200 OK`
   - Response format: `application/json`
   - Request headers:
     - `Authorization: Token <jwt>`
   - Request body: None.
   - Success response:
     `json
{
  "user": {
    "username": "string",
    "email": "user@example.com",
    "token": "string",
    "image": null,
    "bio": null
  }
}
`
     </details>
