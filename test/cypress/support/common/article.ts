import { faker } from "@faker-js/faker";

export interface ArticleRequest {
  title: string;
  description: string;
  body: string;
  tagList: string[];
}

export interface ArticleResponse {
  slug: "string";
  title: "string";
  description: "string";
  body: "string";
  tagList: ["string"];
  createdAt: "string";
  updatedAt: "string";
  favorited: boolean;
  favoritesCount: number;
  author: {
    username: "string";
    bio: "string";
    image: "string";
    following: boolean;
  };
}

export const createArticle = (): ArticleRequest => ({
  title: `${faker.book.title()} ${faker.string.uuid()}`,
  description: faker.lorem.paragraph(),
  body: faker.lorem.text(),
  tagList: [faker.word.noun(), faker.word.noun()],
});
