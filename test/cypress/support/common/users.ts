import { faker } from "@faker-js/faker";

export interface UsersRequest {
  user: {
    username: string;
    email: string;
    password: string;
  };
}

export interface UsersResponse {
  user: {
    username: string;
    email: string;
    token: string;
    image: string | null;
    bio: string | null;
  };
}

export const createUser = (email: string, password: string): UsersRequest => ({
  user: {
    username: faker.person.firstName(),
    email,
    password,
  },
});
