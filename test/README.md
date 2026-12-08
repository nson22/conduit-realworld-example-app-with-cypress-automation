# Executando os Testes

### Pré-requisitos

- [Node.js](https://nodejs.org/en/download/) `v18.11.0+` e npm
- [Git](https://git-scm.com/downloads)
- PostgreSQL (ou outro banco de dados SQL), apenas para rodar os testes na aplicação local

### Instalação

1. Clone o repositório e abra a pasta do projeto.

   ```bash
   git clone https://github.com/nson22/conduit-realworld-example-app-with-cypress-automation.git
   cd conduit-realworld-example-app-with-cypress-automation
   ```

2. Instale as dependências da aplicação (backend e frontend) na raiz do repositório.

   ```bash
   npm install
   ```

3. Instale as dependências do projeto de testes na pasta `test`.

   ```bash
   cd test
   npm install
   ```

### Configuração

Os usuários de teste são lidos do arquivo `.env` na raiz do repositório, o mesmo arquivo usado pelo backend. Adicione estas variáveis a ele:

```bash
## Cypress test users (test/cypress_*.config.ts)
DEV_TEST_USERNAME=testuser
DEV_TEST_EMAIL=testuser@example.com
DEV_TEST_PASSWORD=password123

```

- `DEV_TEST_*`: o usuário da aplicação local. Se essas variáveis não existirem, a configuração local usa os valores mostrados acima.

### Executando na aplicação local

1. Na raiz do repositório, prepare o banco de dados e inicie a aplicação, como descrito no [README principal](../README.md#getting-started).

   ```bash
   npm run sqlz -- db:create
   npm run sqlz -- db:migrate
   npm run dev
   ```

   O frontend roda em `http://localhost:3000` e a API em `http://localhost:3001/api`. O frontend repassa as requisições `/api` para a API, por isso os testes usam `http://localhost:3000` para os dois.

2. Na pasta `test`, execute um dos comandos abaixo.

   | Comando                  | O que faz                                                                          |
   | ------------------------ | ---------------------------------------------------------------------------------- |
   | `npm run open:e2e:local` | Abre o Cypress runner com a configuração local (`cypress_dev.config.ts`).          |
   | `npm run run:e2e:local`  | Executa todos os testes em modo headless com a configuração local e gera o report. |

### Executando um spec ou uma pasta

Adicione `--spec` a qualquer comando `cypress run`:

```bash
npx cypress run --config-file cypress_dev.config.ts --spec "cypress/api/users/**"
npx cypress run --config-file cypress_dev.config.ts --spec "cypress/e2e/pages/login/login.cy.ts"
```

## Gerando o Report

O projeto usa o [cypress-mochawesome-reporter](https://github.com/LironEr/cypress-mochawesome-reporter) para gerar um report em HTML. As duas configurações (`cypress_dev.config.ts` e `cypress_prod.config.ts`) estão com ele habilitado.

1. Inicie a aplicação local, como descrito em [Executando na aplicação local](#executando-na-aplicação-local).
2. Na pasta `test`, execute os testes em modo headless:

   ```bash
   npm run run:e2e:local
   ```

3. Abra o report no navegador:

   ```text
   test/cypress/reports/html/index.html
   ```

## Padrão de Projeto

O projeto usa **Custom Commands** em vez de Page Objects. Os passos reutilizáveis são registrados como comandos `cy.*` em `cypress/support/`, e qualquer spec pode usá-los sem importar classes.

- **Testes de API**
  - Os comandos de requisição (`cy.getRequest`, `cy.postRequest`, `cy.putRequest`, `cy.patchRequest` e `cy.deleteRequest`) enviam as requisições.
  - Os comandos de preparação (`cy.login`, `cy.createUser` e `cy.createArticle`) criam pela API os dados de que cada teste precisa, para que os testes não dependam uns dos outros.
- **Testes Web**
  - `cy.getElement` seleciona elementos pelo nome, por exemplo `cy.getElement("emailInput")`. Os nomes e seletores ficam centralizados em `ui-commands/selectors.ts`, e os seletores usam atributos e textos que existem tanto na aplicação local quanto na de produção (`name` dos campos, `href` dos links, classes CSS e textos dos botões). Se a tela mudar, basta ajustar o seletor nesse arquivo.
  - `cy.loginWithSession` faz login pela API e guarda a sessão com `cy.session`.
- **Dados de teste**: as fábricas em `support/common/` geram dados novos com Faker a cada execução, e os schemas ajv em `support/common/schemas/` validam as respostas da API.
- **Organização**: os specs de API são agrupados por recurso e nomeados pelo método HTTP e endpoint (`post-articles.cy.ts` testa `POST /api/articles`). Os specs Web são agrupados por página.

## Estrutura de Pastas

```text
test/
├── cypress/
│   ├── api/                      # Testes de API
│   │   ├── articles/             # Endpoints /api/articles (GET, POST, PUT, feed)
│   │   └── users/                # Endpoints /api/users e /api/users/login
│   ├── e2e/
│   │   └── pages/                # Testes Web, agrupados por página
│   │       ├── login/
│   │       └── signUp/
│   ├── support/
│   │   ├── api-commands/         # Custom commands de API e seus tipos
│   │   ├── ui-commands/          # Custom commands de UI e seus tipos
│   │   │   └── selectors.ts      # Mapa de seletores dos elementos das telas
│   │   ├── common/               # Fábricas de dados de teste (Faker)
│   │   │   └── schemas/          # Schemas das respostas (ajv)
│   │   └── e2e.ts                # Carrega os comandos e plugins antes de cada spec
│   └── reports/                  # Reports HTML (gerados, não versionados)
├── cypress_dev.config.ts         # Configuração local (http://localhost:3000)
├── cypress_prod.config.ts        # Configuração de produção (fly.dev)
├── package.json                  # Dependências dos testes e scripts npm
└── tsconfig.json                 # Configuração do TypeScript
```

## Plugins e Melhorias

Esta seção descreve os plugins adicionados ao projeto de testes e as melhorias feitas além do projeto base do curso.

### Plugins

| Plugin                                                                                  | O que faz neste projeto                                                                                                                                                                                                                       |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [cypress-plugin-api](https://github.com/filiphric/cypress-plugin-api)                   | Mostra cada requisição e resposta da API (método, URL, headers, body e status) dentro do Cypress runner. `requestMode: true` aplica essa visualização a todo `cy.request`, e `hideCredentials: true` esconde tokens e senhas na visualização. |
| [cypress-mochawesome-reporter](https://github.com/LironEr/cypress-mochawesome-reporter) | Gera um report HTML da execução dos testes, com gráficos e screenshots das falhas, em `cypress/reports/`. Está habilitado em `cypress_dev.config.ts` e `cypress_prod.config.ts`.                                                              |
| [@faker-js/faker](https://fakerjs.dev/)                                                 | Gera dados de teste aleatórios, como títulos, descrições, corpos e tags de artigos e nomes de usuário, para que cada execução use dados novos e os testes não dependam uns dos outros.                                                        |
| [ajv](https://ajv.js.org/)                                                              | Valida o corpo das respostas da API contra schemas JSON, o que verifica todo o contrato da resposta (campos e tipos), e não apenas o status code.                                                                                             |
| [dotenv](https://github.com/motdotla/dotenv)                                            | Carrega as credenciais do usuário de teste do arquivo `.env` na raiz do repositório, para que nenhuma senha fique escrita no código.                                                                                                          |
| [TypeScript](https://www.typescriptlang.org/)                                           | Specs, comandos e fábricas de dados são escritos em TypeScript, com requisições e respostas tipadas (`ArticleRequest`, `ArticleResponse`, `UsersRequest` e `UsersResponse`).                                                                  |

### Melhorias

- **Custom commands de API** (`cypress/support/api-commands/`): `getRequest`, `postRequest`, `putRequest`, `patchRequest` e `deleteRequest` encapsulam o `cy.request` com as configurações padrão. `login`, `createUser` e `createArticle` preparam os dados de teste pela API, sem passar pela interface.
- **Custom commands de UI** (`cypress/support/ui-commands/`): `getElement` seleciona elementos pelo nome definido no mapa de seletores, e `loginWithSession` faz login pela API e guarda a sessão com `cy.session`.
- **Mapa de seletores** (`cypress/support/ui-commands/selectors.ts`): todos os seletores dos testes Web ficam em um único arquivo. Eles usam apenas atributos e textos que já existem na aplicação, sem depender de mudanças no frontend, por isso os mesmos testes rodam na aplicação local e na de produção. O tipo `ElementName` faz o editor acusar um nome de elemento inexistente antes da execução.
- **Fábricas de dados e schemas** (`cypress/support/common/`): `createArticle` e `createUser` montam os corpos das requisições com Faker, e `schemas/` guarda os schemas ajv de artigos e usuários.
- **Testes orientados a dados**: vários specs de API percorrem listas de casos, como cada campo obrigatório, cada valor vazio e cada parâmetro de filtro, para cobrir muitas variações sem duplicar código.
- **Casos de teste em Gherkin**: todos os casos de teste de API e Web deste README estão escritos como cenários Gherkin (Dado / Quando / Então).
- **Configurações local e de produção**: `cypress_dev.config.ts` roda na aplicação local (`http://localhost:3000`), e `cypress_prod.config.ts` roda na aplicação publicada (`https://conduit-realworld-example-app.fly.dev`).

### Documentação da API com Swagger

O Swagger UI permite navegar pelos endpoints da API e testá-los no navegador.

1. Inicie o backend de acordo com a configuração do projeto.
2. Abra `http://localhost:3001/api-docs`. O backend usa a porta 3001 por padrão (`PORT` no arquivo `.env`).

## Planejamento, design e análise dos testes da API

### Endpoints de Artigos

#### Casos de Teste

- **`GET /api/articles/feed`**: Retorna uma lista de artigos.

1. Verificar se requisições não autenticadas são rejeitadas.

   ```gherkin
   # language: pt
   Funcionalidade: API do feed de artigos
     Como consumidor da API
     Eu quero que o endpoint do feed exija autenticação
     Para que apenas usuários autenticados acessem seu feed pessoal

     Cenário: Rejeitar uma requisição não autenticada ao feed de artigos
       Dado que eu não tenho um token de autenticação válido
       Quando eu envio uma requisição GET para "/api/articles/feed"
       Então o status code da resposta deve ser 401
       E o content type da resposta deve ser "application/json"
       E o corpo da resposta deve ser:
         """
         { "errors": { "token": ["is missing"] } }
         """
   ```

2. Verificar o tratamento de erros inesperados.

   ```gherkin
   Cenário: Tratar um erro inesperado no feed de artigos
     Dado que eu sou um usuário autenticado
     Quando eu envio uma requisição GET para "/api/articles/feed" que causa um erro inesperado
     Então o status code da resposta deve ser 422
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
       """
       { "errors": { "title": ["can't be blank"] } }
       """
   ```

3. Verificar a listagem de artigos para requisições autenticadas.

   ```gherkin
   Cenário: Listar os artigos do feed para uma requisição autenticada
     Dado que eu sou um usuário autenticado
     Quando eu envio uma requisição GET para "/api/articles/feed"
     Então o status code da resposta deve ser 200
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve seguir o schema:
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

4. Verificar o limite de resultados por página.

   ```gherkin
   Cenário: Limitar a quantidade de artigos do feed por página
     Dado que eu sou um usuário autenticado
     Quando eu envio uma requisição GET para "/api/articles/feed" com o parâmetro de query "limit"
     Então o status code da resposta deve ser 200
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve seguir o schema de lista de artigos
     E a lista "articles" deve conter no máximo "limit" artigos
   ```

5. Verificar a paginação dos resultados.

   ```gherkin
   Cenário: Paginar os artigos do feed
     Dado que eu sou um usuário autenticado
     Quando eu envio uma requisição GET para "/api/articles/feed" com o parâmetro de query "offset"
     Então o status code da resposta deve ser 200
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve seguir o schema de lista de artigos
   ```

6. Verificar a paginação dos resultados (com limit e offset).

   ```gherkin
   Cenário: Paginar os artigos do feed com limit e offset
     Dado que eu sou um usuário autenticado
     Quando eu envio uma requisição GET para "/api/articles/feed" com os parâmetros de query:
       | limit  | 5 |
       | offset | 0 |
     Então o status code da resposta deve ser 200
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve seguir o schema de lista de artigos
   ```

---

- **GET /api/articles**: Retorna os artigos mais recentes do feed global.

### Casos de Teste

1. Verificar se requisições não autenticadas são rejeitadas.

   ```gherkin
   # language: pt
   Funcionalidade: API de artigos globais
     Como consumidor da API
     Eu quero listar os artigos mais recentes
     Para que eu possa navegar, filtrar e paginar o feed global

     Cenário: Rejeitar uma requisição não autenticada à lista global de artigos
       Dado que eu não tenho um token de autenticação válido
       Quando eu envio uma requisição GET para "/api/articles" com qualquer um dos parâmetros de query opcionais:
         | limit     | Quantidade máxima de artigos retornados. O padrão é 20. |
         | offset    | Quantidade de artigos a pular antes dos resultados.     |
         | tag       | Filtra os artigos por uma tag específica.               |
         | author    | Filtra os artigos por um autor específico.              |
         | favorited | Filtra os artigos pelo usuário que os favoritou.        |
       Então o status code da resposta deve ser 401
       E o content type da resposta deve ser "application/json"
       E o corpo da resposta deve ser:
         """
         { "errors": { "token": ["is missing"] } }
         """
   ```

2. Verificar o tratamento de erros inesperados.

   ```gherkin
   Esquema do Cenário: Tratar um erro inesperado ao filtrar por <param>
     Dado que eu sou um usuário autenticado
     Quando eu envio uma requisição GET para "/api/articles" filtrada por "<param>" que causa um erro inesperado
     Então o status code da resposta deve ser 422
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
       """
       { "errors": { "title": ["can't be blank"] } }
       """

     Exemplos:
       | param     |
       | tag       |
       | author    |
       | favorited |
   ```

3. Verificar a listagem de artigos para requisições autenticadas.

   ```gherkin
   Cenário: Listar os artigos globais para uma requisição autenticada
     Dado que eu sou um usuário autenticado
     E eu criei um artigo
     Quando eu envio uma requisição GET para "/api/articles" sem parâmetros de query
     Então o status code da resposta deve ser 200
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve seguir o schema:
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
     E a lista "articles" deve conter pelo menos 1 artigo
   ```

4. Verificar o filtro por tag.

   ```gherkin
   Cenário: Filtrar os artigos globais por tag
     Dado que eu sou um usuário autenticado
     E existe um artigo com uma tag conhecida
     Quando eu envio uma requisição GET para "/api/articles" com o parâmetro de query "tag" igual a essa tag
     Então o status code da resposta deve ser 200
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve seguir o schema de lista de artigos
     E todo artigo retornado deve conter essa tag em sua "tagList"
   ```

5. Verificar o filtro por autor.

   ```gherkin
   Cenário: Filtrar os artigos globais por autor
     Dado que eu sou um usuário autenticado
     E existe um artigo de um autor conhecido
     Quando eu envio uma requisição GET para "/api/articles" com o parâmetro de query "author" igual ao username desse autor
     Então o status code da resposta deve ser 200
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve seguir o schema de lista de artigos
     E todo artigo retornado deve ser desse autor
   ```

6. Verificar o filtro pelo usuário que favoritou os artigos.

   ```gherkin
   Cenário: Filtrar os artigos globais pelo usuário que os favoritou
     Dado que eu sou um usuário autenticado
     E eu favoritei um artigo
     Quando eu envio uma requisição GET para "/api/articles" com o parâmetro de query "favorited" igual ao meu username
     Então o status code da resposta deve ser 200
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve seguir o schema de lista de artigos
     E os artigos retornados devem incluir o artigo que eu favoritei
   ```

7. Verificar a paginação dos resultados.

   ```gherkin
   Cenário: Paginar os artigos globais com offset
     Dado que eu sou um usuário autenticado
     E existem artigos no feed global
     Quando eu envio uma requisição GET para "/api/articles" com o parâmetro de query "offset"
     Então o status code da resposta deve ser 200
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve seguir o schema de lista de artigos
   ```

8. Verificar o limite de resultados por página.

   ```gherkin
   Cenário: Limitar a quantidade de artigos globais por página
     Dado que eu sou um usuário autenticado
     E existem artigos no feed global
     Quando eu envio uma requisição GET para "/api/articles" com o parâmetro de query "limit"
     Então o status code da resposta deve ser 200
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve seguir o schema de lista de artigos
     E a lista "articles" deve conter no máximo "limit" artigos
   ```

9. Verificar a paginação dos resultados (com limit e offset).

   ```gherkin
   Cenário: Paginar os artigos globais com limit e offset
     Dado que eu sou um usuário autenticado
     E existem artigos suficientes no feed global
     Quando eu envio uma requisição GET para "/api/articles" com os parâmetros de query:
       | limit  | um número de 1 a 10 |
       | offset | um número de 1 a 10 |
     Então o status code da resposta deve ser 200
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve seguir o schema de lista de artigos
     E a lista "articles" deve conter exatamente "limit" artigos
   ```

---

- **POST /api/articles**: Cria um novo artigo.

1. Verificar se requisições não autenticadas são rejeitadas.

   ```gherkin
   # language: pt
   Funcionalidade: API de criação de artigos
     Como autor
     Eu quero publicar novos artigos
     Para que outros usuários possam lê-los

     Cenário: Rejeitar a criação de artigo sem autenticação
       Dado que eu não tenho um token de autenticação válido
       Quando eu envio uma requisição POST para "/api/articles" com o corpo:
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
       Então o status code da resposta deve ser 401
       E o content type da resposta deve ser "application/json"
       E o corpo da resposta deve ser:
         """
         { "errors": { "token": ["is missing"] } }
         """
   ```

2. Verificar o tratamento de erros inesperados.

   ```gherkin
   Esquema do Cenário: Rejeitar um artigo com <field> vazio
     Dado que eu sou um usuário autenticado
     Quando eu envio uma requisição POST para "/api/articles" com o campo "<field>" vazio e os demais campos preenchidos
     Então o status code da resposta deve ser 422
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
       """
       { "errors": { "<field>": ["can't be blank"] } }
       """

     Exemplos:
       | field       |
       | title       |
       | description |
       | body        |
   ```

3. Verificar o tratamento de dados duplicados.

   ```gherkin
   Cenário: Rejeitar um artigo duplicado
     Dado que eu sou um usuário autenticado
     E eu já criei um artigo
     Quando eu envio uma requisição POST para "/api/articles" com os mesmos dados:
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
     Então o status code da resposta deve ser 409
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
       """
       { "errors": { "username": ["has already been taken"] } }
       """
   ```

4. Verificar a criação de artigo com sucesso.

   ```gherkin
   Cenário: Criar um artigo com sucesso
     Dado que eu sou um usuário autenticado
     Quando eu envio uma requisição POST para "/api/articles" com o corpo:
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
     Então o status code da resposta deve ser 201
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve seguir o schema:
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

- **GET /api/articles/{slug}**: Retorna um artigo específico.

1. Verificar se requisições não autenticadas são rejeitadas.

   ```gherkin
   # language: pt
   Funcionalidade: API de consulta de artigo
     Como consumidor da API
     Eu quero consultar um único artigo pelo seu slug
     Para que eu possa ler o seu conteúdo

     Cenário: Rejeitar uma requisição não autenticada de um artigo
       Dado que eu não tenho um token de autenticação válido
       Quando eu envio uma requisição GET para "/api/articles/{slug}"
       Então o status code da resposta deve ser 404
       E o content type da resposta deve ser "application/json"
       E o corpo da resposta deve ser:
         """
         { "errors": { "resource": ["Not found"] } }
         """
   ```

2. Verificar o tratamento de erros inesperados.

   ```gherkin
   Cenário: Tratar um erro inesperado ao consultar um artigo
     Dado que eu sou um usuário autenticado
     Quando eu envio uma requisição GET para "/api/articles/{slug}" que causa um erro inesperado
     Então o status code da resposta deve ser 422
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
       """
       { "errors": { "title": ["can't be blank"] } }
       """
   ```

3. Verificar a consulta de artigo com sucesso.

   ```gherkin
   Cenário: Consultar um artigo com sucesso
     Dado que eu sou um usuário autenticado
     E existe um artigo com um slug conhecido
     Quando eu envio uma requisição GET para "/api/articles/{slug}" com esse slug
     Então o status code da resposta deve ser 200
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve seguir o schema:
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

- **PUT /api/articles/{slug}**: Atualiza um artigo específico.

1. Verificar se requisições não autenticadas são rejeitadas.

   ```gherkin
   # language: pt
   Funcionalidade: API de atualização de artigos
     Como autor
     Eu quero atualizar meus artigos
     Para que o conteúdo deles continue correto

     Cenário: Rejeitar a atualização de artigo sem autenticação
       Dado que eu não tenho um token de autenticação válido
       E existe um artigo com um slug conhecido
       Quando eu envio uma requisição PUT para "/api/articles/{slug}" com o corpo:
         """
         {
           "article": {
             "title": "string",
             "description": "string",
             "body": "string"
           }
         }
         """
       Então o status code da resposta deve ser 401
       E o content type da resposta deve ser "application/json"
       E o corpo da resposta deve ser:
         """
         { "errors": { "token": ["is missing"] } }
         """
   ```

2. Verificar o tratamento de um identificador de artigo inválido.

   ```gherkin
   Cenário: Rejeitar uma atualização com um identificador de artigo inválido
     Dado que eu sou um usuário autenticado
     Quando eu envio uma requisição PUT para "/api/articles/{slug}" com um slug inválido e o corpo:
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
     Então o status code da resposta deve ser 403
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
       """
       { "errors": { "resource": ["forbidden"] } }
       """
   ```

3. Verificar o tratamento de dados inexistentes.

   ```gherkin
   Cenário: Rejeitar a atualização de um artigo que não existe
     Dado que eu sou um usuário autenticado
     Quando eu envio uma requisição PUT para "/api/articles/{slug}" com um slug que não existe e o corpo:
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
     Então o status code da resposta deve ser 404
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
       """
       { "errors": { "article": ["not found"] } }
       """
   ```

4. Verificar o tratamento de erros inesperados.

   ```gherkin
   Cenário: Tratar um erro inesperado ao atualizar um artigo
     Dado que eu sou um usuário autenticado
     E existe um artigo com um slug conhecido
     Quando eu envio uma requisição PUT para "/api/articles/{slug}" que causa um erro inesperado
     Então o status code da resposta deve ser 422
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
       """
       { "errors": { "title": ["can't be blank"] } }
       """
   ```

5. Verificar a atualização de artigo com campos vazios.

   ```gherkin
   Esquema do Cenário: Manter <field> quando ele é enviado como string vazia
     Dado que eu sou um usuário autenticado
     E eu criei um artigo para o teste
     Quando eu envio uma requisição PUT para "/api/articles/{slug}" com "<field>" igual a uma string vazia
     Então o status code da resposta deve ser 200
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve seguir o schema de artigo único
     E o valor de "<field>" deve ser o mesmo de antes da atualização

     Exemplos:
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

6. Verificar a atualização de artigo com sucesso.

   ```gherkin
   Cenário: Atualizar um artigo com sucesso
     Dado que eu sou um usuário autenticado
     E eu criei um artigo
     Quando eu envio uma requisição PUT para "/api/articles/{slug}" com o corpo:
       """
       {
         "article": {
           "title": "string",
           "description": "string",
           "body": "string"
         }
       }
       """
     Então o status code da resposta deve ser 200
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve seguir o schema:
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

- **DELETE /api/articles/{slug}**: Exclui um artigo específico.

Estes casos estão documentados e aguardam automação com Cypress.

1. Verificar se requisições não autenticadas são rejeitadas.

   ```gherkin
   # language: pt
   Funcionalidade: API de exclusão de artigos
     Como autor
     Eu quero excluir meus artigos
     Para que eles não fiquem mais publicados

     Cenário: Rejeitar a exclusão de artigo sem autenticação
       Dado que eu não tenho um token de autenticação válido
       Quando eu envio uma requisição DELETE para "/api/articles/{slug}"
       Então o status code da resposta deve ser 401
       E o content type da resposta deve ser "application/json"
       E o corpo da resposta deve ser:
         """
         { "errors": { "token": ["is missing"] } }
         """
   ```

2. Verificar o tratamento de um identificador de artigo inválido.

   ```gherkin
   Cenário: Rejeitar uma exclusão com um identificador de artigo inválido
     Dado que eu sou um usuário autenticado
     Quando eu envio uma requisição DELETE para "/api/articles/{slug}" com um slug inválido
     Então o status code da resposta deve ser 403
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
       """
       { "errors": { "resource": ["forbidden"] } }
       """
   ```

3. Verificar o tratamento de dados inexistentes.

   ```gherkin
   Cenário: Rejeitar a exclusão de um artigo que não existe
     Dado que eu sou um usuário autenticado
     Quando eu envio uma requisição DELETE para "/api/articles/{slug}" com um slug que não existe
     Então o status code da resposta deve ser 404
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
       """
       { "errors": { "article": ["not found"] } }
       """
   ```

4. Verificar o tratamento de erros na exclusão de artigos.

   ```gherkin
   Cenário: Tratar um erro inesperado ao excluir um artigo
     Dado que eu sou um usuário autenticado
     Quando eu envio uma requisição DELETE para "/api/articles/{slug}" que causa um erro inesperado
     Então o status code da resposta deve ser 422
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
       """
       { "errors": { "title": ["can't be blank"] } }
       """
   ```

5. Verificar a exclusão de artigo com sucesso.

   ```gherkin
   Cenário: Excluir um artigo com sucesso
     Dado que eu sou um usuário autenticado
     E eu criei um artigo
     Quando eu envio uma requisição DELETE para "/api/articles/{slug}" com o slug desse artigo
     Então o status code da resposta deve ser 204
     E o corpo da resposta deve estar vazio
   ```

---

### Endpoints de Usuários

#### Casos de Teste

- **POST /api/users**: Cadastra um usuário.

1. Verificar se o cadastro rejeita um usuário já cadastrado.

   ```gherkin
   # language: pt
   Funcionalidade: API de cadastro de usuários
     Como novo visitante
     Eu quero cadastrar uma conta pela API
     Para que eu possa me autenticar e usar a aplicação

     Cenário: Rejeitar o cadastro de um usuário já cadastrado
       Dado que já existe um usuário cadastrado com o username "existing-user"
       Quando eu envio uma requisição POST para "/api/users" com o corpo:
         """
         {
           "user": {
             "username": "existing-user",
             "email": "existing@example.com",
             "password": "example-password"
           }
         }
         """
       Então o status code da resposta deve ser 409
       E o content type da resposta deve ser "application/json"
       E o corpo da resposta deve ser:
         """
         { "errors": { "username": ["has already been taken"] } }
         """
   ```

2. Verificar se o cadastro rejeita um usuário já cadastrado.

   ```gherkin
   Cenário: Tratar um erro inesperado ao cadastrar um usuário já cadastrado
     Dado que já existe um usuário cadastrado com o username "existing-user"
     Quando eu envio uma requisição POST para "/api/users" com o corpo:
       """
       {
         "user": {
           "username": "existing-user",
           "email": "existing@example.com",
           "password": "example-password"
         }
       }
       """
     Então o status code da resposta deve ser 422
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
       """
       { "errors": { "username": ["has already been taken"] } }
       """
   ```

3. Verificar o cadastro de um novo usuário com sucesso.

   ```gherkin
   Cenário: Cadastrar um novo usuário com sucesso
     Dado que não existe usuário cadastrado com o email "new@example.com"
     Quando eu envio uma requisição POST para "/api/users" com o corpo:
       """
       {
         "user": {
           "username": "new-user",
           "email": "new@example.com",
           "password": "example-password"
         }
       }
       """
     Então o status code da resposta deve ser 201
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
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

4. Verificar se o cadastro rejeita uma requisição sem `username`.

   ```gherkin
   Cenário: Rejeitar um cadastro sem username
     Quando eu envio uma requisição POST para "/api/users" sem o campo "username"
     Então o status code da resposta deve ser 422
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
       """
       { "body": ["A username is required"] }
       """
   ```

5. Verificar se o cadastro rejeita uma requisição sem `email`.

   ```gherkin
   Cenário: Rejeitar um cadastro sem email
     Quando eu envio uma requisição POST para "/api/users" sem o campo "email"
     Então o status code da resposta deve ser 422
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
       """
       { "body": ["A email is required"] }
       """
   ```

6. Verificar se o cadastro rejeita uma requisição sem `password`.

   ```gherkin
   Cenário: Rejeitar um cadastro sem password
     Quando eu envio uma requisição POST para "/api/users" sem o campo "password"
     Então o status code da resposta deve ser 422
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
       """
       { "body": ["A password is required"] }
       """
   ```

7. Verificar o cadastro de um novo usuário.

   ```gherkin
   Cenário: Verificar o cadastro de um novo usuário
     Quando eu envio uma requisição POST para "/api/users" com o corpo:
       """
       {
         "user": {
           "username": "string",
           "email": "string",
           "password": "string"
         }
       }
       """
     Então o status code da resposta deve ser 404
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve seguir o schema:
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

- **POST /api/users/login**: Autentica um usuário.

1. Verificar se o login rejeita um email não reconhecido.

   ```gherkin
   # language: pt
   Funcionalidade: API de login de usuários
     Como usuário cadastrado
     Eu quero me autenticar pela API
     Para que eu receba um token para acessar os recursos protegidos

     Cenário: Rejeitar um login com email não reconhecido
       Dado que não existe usuário cadastrado com o email "unknown@example.com"
       Quando eu envio uma requisição POST para "/api/users/login" com o corpo:
         """
         {
           "user": {
             "email": "unknown@example.com",
             "password": "example-password"
           }
         }
         """
       Então o status code da resposta deve ser 404
       E o content type da resposta deve ser "application/json"
       E o corpo da resposta deve ser:
         """
         { "errors": { "body": ["Email not found sign in first"] } }
         """
   ```

2. Verificar se o login rejeita uma senha não reconhecida.

   ```gherkin
   Cenário: Rejeitar um login com senha não reconhecida
     Quando eu envio uma requisição POST para "/api/users/login" com o corpo:
       """
       {
         "user": {
           "email": "unknown@example.com",
           "password": "example-password"
         }
       }
       """
     Então o status code da resposta deve ser 404
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
       """
       { "errors": { "body": ["Email not found sign in first"] } }
       """
   ```

3. Verificar o login com sucesso usando credenciais válidas.

   ```gherkin
   Cenário: Fazer login com sucesso usando credenciais válidas
     Dado que existe um usuário cadastrado com o email "existing@example.com" e a senha "example-password"
     Quando eu envio uma requisição POST para "/api/users/login" com o corpo:
       """
       {
         "user": {
           "email": "existing@example.com",
           "password": "example-password"
         }
       }
       """
     Então o status code da resposta deve ser 200
     E o content type da resposta deve ser "application/json"
     E o corpo da resposta deve ser:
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

4. Verificar o login com sucesso de vários usuários.

   ```gherkin
   Cenário: Fazer login com sucesso com cada conta da fixture de credenciais
     Dado que a fixture de credenciais contém várias contas cadastradas
     Quando eu envio uma requisição POST para "/api/users/login" para cada conta
     Então o status code da resposta deve ser 200 em cada login
     E o content type da resposta deve ser "application/json"
     E cada corpo de resposta deve conter os dados e o token do usuário logado
   ```

---

- **GET /api/user**: Retorna o usuário autenticado. O spec de login verifica essa resposta após o login com sucesso, tanto com a conta configurada quanto com as contas da fixture.

1. Verificar a consulta do usuário atual após o login.

   ```gherkin
   # language: pt
   Funcionalidade: API do usuário atual
     Como usuário autenticado
     Eu quero consultar meus próprios dados
     Para que a aplicação saiba quem está logado

     Cenário: Consultar o usuário atual após o login
       Dado que eu fiz login e recebi um token JWT
       Quando eu envio uma requisição GET para "/api/user" sem corpo e com o header:
         | Authorization | Token <jwt> |
       Então o status code da resposta deve ser 200
       E o content type da resposta deve ser "application/json"
       E o corpo da resposta deve seguir o schema:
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

## Planejamento, design e análise dos testes Web

### Funcionalidade de Login

#### Casos de Teste

1.  Verificar o login com sucesso usando credenciais válidas

    ```gherkin
    # language: pt
    Funcionalidade: Login
      Como usuário cadastrado
      Eu quero entrar com minhas credenciais
      Para que eu possa acessar meu feed pessoal

      Cenário: Login com sucesso usando credenciais válidas
        Dado que eu sou um usuário cadastrado com email e senha válidos
        E eu estou na página inicial
        Quando eu clico no link "Sign in" da navbar
        E eu preencho o campo de email com meu email cadastrado
        E eu preencho o campo de senha com minha senha
        E eu clico no botão "Sign in"
        Então eu devo estar logado
        E a aba "Your Feed" deve estar visível e ativa
    ```

2.  Verificar se o login é rejeitado com credenciais inválidas

    ```gherkin
    Cenário: Rejeitar o login com credenciais inválidas
      Dado que eu estou na página inicial
      Quando eu clico no link "Sign in" da navbar
      E eu preencho o campo de email com um email não cadastrado
      E eu preencho o campo de senha com uma senha inválida
      E eu clico no botão "Sign in"
      Então eu não devo estar logado
      E eu devo ver a mensagem de erro "Email not found sign in first"
    ```

3.  Verificar se o login é rejeitado com email válido e senha inválida

    ```gherkin
    Cenário: Rejeitar o login com email válido e senha inválida
      Dado que eu sou um usuário cadastrado
      E eu estou na página inicial
      Quando eu clico no link "Sign in" da navbar
      E eu preencho o campo de email com meu email cadastrado
      E eu preencho o campo de senha com uma senha incorreta
      E eu clico no botão "Sign in"
      Então eu não devo estar logado
      E eu devo ver a mensagem de erro "Wrong email/password combination"
    ```

4.  Verificar se o login é rejeitado com email inválido e senha válida

    ```gherkin
    Cenário: Rejeitar o login com email inválido e senha válida
      Dado que eu sou um usuário cadastrado
      E eu estou na página inicial
      Quando eu clico no link "Sign in" da navbar
      E eu preencho o campo de email com um email não cadastrado
      E eu preencho o campo de senha com minha senha
      E eu clico no botão "Sign in"
      Então eu não devo estar logado
      E eu devo ver a mensagem de erro "Email not found sign in first"
    ```

5.  Verificar se o login é rejeitado com email e senha vazios

    ```gherkin
    Cenário: Rejeitar o login com email e senha vazios
      Dado que eu estou na página inicial
      Quando eu clico no link "Sign in" da navbar
      E eu deixo o campo de email vazio
      E eu deixo o campo de senha vazio
      E eu clico no botão "Sign in"
      Então o formulário não deve ser enviado
      E o campo de email deve exibir uma mensagem de campo obrigatório
    ```

6.  Verificar se o login é rejeitado com email válido e senha vazia

    ```gherkin
    Cenário: Rejeitar o login com email válido e senha vazia
      Dado que eu sou um usuário cadastrado
      E eu estou na página inicial
      Quando eu clico no link "Sign in" da navbar
      E eu preencho o campo de email com meu email cadastrado
      E eu deixo o campo de senha vazio
      E eu clico no botão "Sign in"
      Então o formulário não deve ser enviado
      E o campo de senha deve exibir uma mensagem de campo obrigatório
    ```

### Funcionalidade de Cadastro

#### Casos de Teste

1.  Verificar se um novo usuário consegue se cadastrar

    ```gherkin
    # language: pt
    Funcionalidade: Cadastro
      Como novo visitante
      Eu quero criar uma conta
      Para que eu possa acessar a aplicação como usuário autenticado

      Cenário: Cadastro de um novo usuário com sucesso
        Dado que eu estou na página inicial
        Quando eu clico no link "Sign up" da navbar
        E eu preencho o campo de username com um username único
        E eu preencho o campo de email com um email único
        E eu preencho o campo de senha com uma senha válida
        E eu clico no botão "Sign up"
        Então eu devo estar cadastrado e logado
        E eu devo ser redirecionado para a página inicial
        E a aba "Your Feed" deve estar visível e ativa
    ```

2.  Verificar se o cadastro é rejeitado quando o usuário já está cadastrado

    ```gherkin
    Cenário: Rejeitar o cadastro com um email já cadastrado
      Dado que já existe um usuário cadastrado com o meu email
      E eu estou na página inicial
      Quando eu clico no link "Sign up" da navbar
      E eu preencho o campo de username com um novo username
      E eu preencho o campo de email com o email já cadastrado
      E eu preencho o campo de senha com uma senha válida
      E eu clico no botão "Sign up"
      Então eu não devo ser cadastrado
      E eu devo ver a mensagem de erro "Email already exists.. try logging in"
    ```

3.  Verificar se o cadastro é rejeitado com username vazio

    ```gherkin
    Cenário: Rejeitar o cadastro com username vazio
      Dado que eu estou na página inicial
      Quando eu clico no link "Sign up" da navbar
      E eu deixo o campo de username vazio
      E eu preencho o campo de email com um email válido
      E eu preencho o campo de senha com uma senha válida
      E eu clico no botão "Sign up"
      Então o formulário não deve ser enviado
      E o campo de username deve exibir uma mensagem de campo obrigatório
    ```

4.  Verificar se o cadastro é rejeitado com email vazio

    ```gherkin
    Cenário: Rejeitar o cadastro com email vazio
      Dado que eu estou na página inicial
      Quando eu clico no link "Sign up" da navbar
      E eu preencho o campo de username com um username válido
      E eu deixo o campo de email vazio
      E eu preencho o campo de senha com uma senha válida
      E eu clico no botão "Sign up"
      Então o formulário não deve ser enviado
      E o campo de email deve exibir uma mensagem de campo obrigatório
    ```

5.  Verificar se o cadastro é rejeitado com senha vazia

    ```gherkin
    Cenário: Rejeitar o cadastro com senha vazia
      Dado que eu estou na página inicial
      Quando eu clico no link "Sign up" da navbar
      E eu preencho o campo de username com um username válido
      E eu preencho o campo de email com um email válido
      E eu deixo o campo de senha vazio
      E eu clico no botão "Sign up"
      Então o formulário não deve ser enviado
      E o campo de senha deve exibir uma mensagem de campo obrigatório
    ```
