import Ajv from "ajv";

const ajv = new Ajv();

export const articleSchema = ajv.compile({
  type: "object",
  required: ["articles", "articlesCount"],
  properties: {
    articlesCount: { type: "integer", minimum: 0 },
    articles: {
      type: "array",
      items: {
        type: "object",
        required: ["slug", "tagList"],
        properties: {
          slug: { type: "string" },
          tagList: {
            type: "array",
            items: { type: "string" },
          },
        },
      },
    },
  },
});
