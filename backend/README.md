# Backend

## Atualização do backend

Esta atualização do backend é baseada no projeto [realworld-example-app](https://github.com/gothinkster/realworld-example-app) foi adicionada a automação de testes com Cypress, além de ajustes para atender aos requisitos do projeto como melhoria de documentação do desafio proposto,

## Documentação da API com Swagger

O Swagger UI permite consultar e testar os endpoints da API pelo navegador.

### Acessar

1. Inicie o backend de acordo com a configuração do projeto.
2. Acesse `http://localhost:<porta>/api-docs`, substituindo `<porta>` pela porta usada pelo backend. Se o Swagger estiver configurado em outro caminho, utilize a URL definida na configuração da aplicação.

### Usar

1. Expanda um endpoint para ver os parâmetros, o formato do corpo da requisição e as respostas documentadas.
2. Clique em **Try it out**, preencha os dados necessários e selecione **Execute** para enviar a requisição.
3. Consulte a resposta, o código HTTP e o corpo retornados.
4. Para endpoints protegidos, use **Authorize** para informar as credenciais ou o token exigidos pela API, se essa opção estiver disponível.

As requisições feitas pelo Swagger seguem as mesmas regras de autenticação e validação da API.

## Teste de API para o projeto

### Endpoint Articles

#### Caso de teste

<details>
<summary>Detalhes do caso de teste</summary>

- **GET /api/articles/feed**: Retorna uma lista de artigos.

1. should block access without authentication
   - Status code: `401 Unauthorized`
   - Params:
     - `limit`: number (opcional) - O número máximo de artigos a serem retornados. Padrão: 20.
     - `offset`: number (opcional) - O número de artigos a serem ignorados antes de começar a coletar os resultados. Padrão: 0.
   - Response:
     `Content-type/application/json`
     ```json
     { "errors": { "token": ["is missing"] } }
     ```
2. Validar erros inesperados.
   - Status code: `422 Unprocessable Entity`
   - Estrutura de retorno: `Content-type/application/json`.
   - Mensagem de erro:
     ```json
     { "errors": { "title": ["can't be blank"] } }
     ```
3. Validar listagem autenticada.
   - Status code: `200 OK`
   - Estrutura de retorno: `Content-type/application/json`.
   - Mensagem de sucesso:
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
4. Validar limite de resultados por página.
   - Status code: `200 OK`
   - Estrutura de retorno: `Content-type/application/json`.
   - Mensagem de sucesso:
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
5. Validar paginação de resultados.
   - Status code: `200 OK`
   - Estrutura de retorno: `Content-type/application/json`.
   - Mensagem de sucesso:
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

- **GET /api/articles**: Retorna artigos globais recentes.

### Casos de testes

1. Validar bloqueio sem autenticação
   - Status code: `401 Unauthorized`
   - Estrutura de retorno: `Content-type/application/json`.
   - Parâmetros de entrada:
     - `limit`: number (opcional) - O número máximo de artigos a serem retornados. Padrão: 20.
     - `offset`: number (opcional) - O número de artigos a serem ignorados antes de começar a coletar os resultados. Padrão: 0.
     - `tag`: string (opcional) - Filtra os artigos por uma tag específica.
     - `author`: string (opcional) - Filtra os artigos por um autor específico.
     - `favorited`: string (opcional) - Filtra os artigos por um usuário que os favoritou.
   - Mensagem de erro:
     ```json
     { "errors": { "token": ["is missing"] } }
     ```
2. Validar erros inesperados.
   - Status code: `422 Unprocessable Entity`
   - Estrutura de retorno: `Content-type/application/json`.
   - Parâmetros de entrada:
     - `limit`: number (opcional) - O número máximo de artigos a serem retornados. Padrão: 20.
     - `offset`: number (opcional) - O número de artigos a serem ignorados antes de começar a coletar os resultados. Padrão: 0.
     - `tag`: string (opcional) - Filtra os artigos por uma tag específica.
     - `author`: string (opcional) - Filtra os artigos por um autor específico.
     - `favorited`: string (opcional) - Filtra os artigos por um usuário que os favoritou.
   - Mensagem de erro:
     ```json
     { "errors": { "title": ["can't be blank"] } }
     ```
3. Validar listagem de artigos globais.
   - Status code: `200 OK`
   - Estrutura de retorno: `Content-type/application/json`.
   - Parâmetros de entrada:
     - `limit`: number (opcional) - O número máximo de artigos a serem retornados. Padrão: 20.
     - `offset`: number (opcional) - O número de artigos a serem ignorados antes de começar a coletar os resultados. Padrão: 0.
     - `tag`: string (opcional) - Filtra os artigos por uma tag específica.
     - `author`: string (opcional) - Filtra os artigos por um autor específico.
     - `favorited`: string (opcional) - Filtra os artigos por um usuário que os favoritou.
   - Mensagem de sucesso:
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
4. Validar filtro por tag.
   - Status code: `200 OK`
   - Estrutura de retorno: `Content-type/application/json`.
   - Parâmetros de entrada:
     - `tag`: string (opcional) - Filtra os artigos por uma tag específica.
   - Mensagem de sucesso:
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
5. Validar filtro por autor.
   - Status code: `200 OK`
   - Estrutura de retorno: `Content-type/application/json`.
   - Parâmetros de entrada:
     - `author`: string (opcional) - Filtra os artigos por um autor específico.
   - Mensagem de sucesso:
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
6. Validar filtro por favoritado.
   - Status code: `200 OK`
   - Estrutura de retorno: `Content-type/application/json`.
   - Parâmetros de entrada:
     - `favorited`: string (opcional) - Filtra os artigos por um usuário que os favoritou.
   - Mensagem de sucesso:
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
7. Validar paginação de resultados.
   - Status code: `200 OK`
   - Estrutura de retorno: `Content-type/application/json`.
   - Parâmetros de entrada:
     - `offset`: number (opcional) - O número de artigos a serem ignorados antes de começar a coletar os resultados. Padrão: 0.
   - Mensagem de sucesso:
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
8. Validar limite de resultados por página.
   - Status code: `200 OK`
   - Estrutura de retorno: `Content-type/application/json`.
   - Parâmetros de entrada:
     - `limit`: number (opcional) - O número máximo de artigos a serem retornados. Padrão: 20.
   - Mensagem de sucesso:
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

- **POST /api/articles**: Cria um novo artigo.

1. Validar bloqueio sem autenticação
   - Status code: `401 Unauthorized`
   - Estrutura de retorno: `Content-type/application/json`.
   - Corpo de requisição:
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
   - Mensagem de erro:
     ```json
     { "errors": { "token": ["is missing"] } }
     ```
2. Validar erros inesperados.
   - Status code: `422 Unprocessable Entity`
   - Estrutura de retorno: `Content-type/application/json`.
   - Corpo de requisição:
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
   - Mensagem de erro:
     ```json
     { "errors": { "title": ["can't be blank"] } }
     ```
3. Validar dados já existentes.
   - Status code: `409 Conflict`
   - Estrutura de retorno: `Content-type/application/json`.
   - Corpo de requisição:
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
   - Mensagem de erro:
     ```json
     { "errors": { "username": ["has already been taken"] } }
     ```
4. Validar criação de artigo com sucesso.
   - Status code: `201 Created`
   - Estrutura de retorno: `Content-type/application/json`.
   - Corpo de requisição:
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
   - Mensagem de sucesso:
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

- **GET /api/articles/{slug}**: Recupera um artigo específico.

1. Validar bloqueio sem autenticação
   - Status code: `404 Not Found`
   - Estrutura de retorno: `Content-type/application/json`.
   - Mensagem de erro:
     ```json
     { "errors": { "resource": ["Not found"] } }
     ```
2. Validar erros inesperados.
   - Status code: `422 Unprocessable Entity`
   - Estrutura de retorno: `Content-type/application/json`.
   - Mensagem de erro:
     ```json
     { "errors": { "title": ["can't be blank"] } }
     ```
3. Validar recuperação de artigo com sucesso.
   - Status code: `200 OK`
   - Estrutura de retorno: `Content-type/application/json`.
   - Parametros de entrada:
     - `slug`: string (obrigatório) - O identificador único do artigo.
   - Mensagem de sucesso:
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

- **PUT /api/articles/{slug}**: Atualiza um artigo específico.

1. Validar bloqueio sem autenticação
   - Status code: `401 Unauthorized`
   - Estrutura de retorno: `Content-type/application/json`.
   - Corpo de requisição:
     ```json
     {
       "article": {
         "title": "string",
         "description": "string",
         "body": "string"
       }
     }
     ```
   - Mensagem de erro:
     ```json
     { "errors": { "token": ["is missing"] } }
     ```
2. Validar identificador de artigo inválido.
   - Status code: `403 Forbidden`
   - Estrutura de retorno: `Content-type/application/json`.
   - Corpo de requisição:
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
   - Mensagem de erro:
     ```json
     { "errors": { "resource": ["forbidden"] } }
     ```
3. Validar dados não existentes.
   - Status code: `404 Not Found`
   - Estrutura de retorno: `Content-type/application/json`.
   - Corpo de requisição:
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
   - Mensagem de erro:
     ```json
     { "errors": { "article": ["not found"] } }
     ```
4. Validar erros inesperados.
   - Status code: `422 Unprocessable Entity`
   - Estrutura de retorno: `Content-type/application/json`.
   - Corpo de requisição:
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
   - Mensagem de erro:
     ```json
     { "errors": { "title": ["can't be blank"] } }
     ```
5. Validar dados já existentes.
   - Status code: `409 Conflict`
   - Estrutura de retorno: `Content-type/application/json`.
   - Corpo de requisição:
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
   - Mensagem de erro:
     ```json
     { "errors": { "username": ["has already been taken"] } }
     ```
6. Validar atualização de artigo com sucesso.
   - Status code: `200 OK`
   - Estrutura de retorno: `Content-type/application/json`.
   - Corpo de requisição:
     ```json
     {
       "article": {
         "title": "string",
         "description": "string",
         "body": "string"
       }
     }
     ```
   - Mensagem de sucesso:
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

- **DELETE /api/articles/{slug}**: Exclui um artigo específico.

1. Validar bloqueio sem autenticação
   - Status code: `401 Unauthorized`
   - Estrutura de retorno: `Content-type/application/json`.
   - Parametros de entrada:
     - `slug`: string (obrigatório) - O identificador único do artigo.
   - Mensagem de erro:
     ```json
     { "errors": { "token": ["is missing"] } }
     ```
2. Validar identificador de artigo inválido.
   - Status code: `403 Forbidden`
   - Estrutura de retorno: `Content-type/application/json`.
   - Parametros de entrada:
     - `slug`: string (obrigatório) - O identificador único do artigo.
   - Mensagem de erro:
     ```json
     { "errors": { "resource": ["forbidden"] } }
     ```
3. Validar dados não existentes.
   - Status code: `404 Not Found`
   - Estrutura de retorno: `Content-type/application/json`.
   - Parametros de entrada:
     - `slug`: string (obrigatório) - O identificador único do artigo.
   - Mensagem de erro:
     ```json
     { "errors": { "article": ["not found"] } }
     ```
4. Validar exclusão de artigo com erro.
   - Status code: `422 Unprocessable Entity`
   - Estrutura de retorno: `Content-type/application/json`.
   - Parametros de entrada:
     - `slug`: string (obrigatório) - O identificador único do artigo.
   - Mensagem de erro:
     ```json
     {
       "errors": {
         "title": ["can't be blank"]
       }
     }
     ```
5. Validar exclusão de artigo.
   - Status code: `204 No Content`
   - Parametros de entrada:
     - `slug`: string (obrigatório) - O identificador único do artigo.
   - Mensagem de erro:
   `plaintext
  No content
  `
   </details>

---

### Endpoint Comments

#### Caso de teste
