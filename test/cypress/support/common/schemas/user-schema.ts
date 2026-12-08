import Ajv from "ajv";

const ajv = new Ajv();

export const userSchema = ajv.compile({
  type: "object",
  required: ["user"],
  properties: {
    user: {
      type: "object",
      required: ["email", "username", "bio", "image", "token"],
      properties: {
        email: { type: "string", minLength: 1 },
        username: { type: "string", minLength: 1 },
        bio: { type: ["string", "null"] },
        image: { type: ["string", "null"] },
        token: { type: "string", minLength: 1 },
      },
    },
  },
});
