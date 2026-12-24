import { describe, it, expect } from "vitest"
import * as E from "fp-ts/Either"
import { OpenAPIV3 } from "openapi-types"
import { convertOpenApiDocsToHopp } from "../index"

describe("convertOpenApiDocsToHopp JSON string request body serialization", () => {
  it("quotes string examples for JSON media types while preserving plain text", async () => {
    const doc: OpenAPIV3.Document = {
      openapi: "3.0.3",
      info: {
        title: "String Example Import",
        version: "1.0.0",
      },
      servers: [{ url: "https://example.invalid" }],
      paths: {
        "/json-example": {
          post: {
            summary: "JSON media example",
            operationId: "jsonExample",
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: { type: "string" },
                  example: "hello",
                },
              },
            },
            responses: { "204": { description: "No Content" } },
          },
        },
        "/json-examples-map": {
          post: {
            summary: "JSON named example",
            operationId: "jsonNamedExample",
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: { type: "string" },
                  examples: {
                    first: { value: 'say "hi"' },
                  },
                },
              },
            },
            responses: { "204": { description: "No Content" } },
          },
        },
        "/json-schema-example": {
          post: {
            summary: "JSON schema example",
            operationId: "jsonSchemaExample",
            requestBody: {
              required: true,
              content: {
                "application/ld+json": {
                  schema: { type: "string", example: "linked data text" },
                },
              },
            },
            responses: { "204": { description: "No Content" } },
          },
        },
        "/plain-string": {
          post: {
            summary: "Plain text string",
            operationId: "plainString",
            requestBody: {
              required: true,
              content: {
                "text/plain": {
                  schema: { type: "string" },
                  example: "hello",
                },
              },
            },
            responses: { "204": { description: "No Content" } },
          },
        },
      },
    }

    const result = await convertOpenApiDocsToHopp([doc])()
    expect(E.isRight(result)).toBe(true)
    if (E.isLeft(result)) return

    const collection = result.right[0]
    const byName = (name: string) =>
      collection.requests.find((r) => r.name === name)

    const jsonExampleReq = byName("JSON media example")
    expect(jsonExampleReq?.body.contentType).toBe("application/json")
    expect(jsonExampleReq?.body.body).toBe('"hello"')

    const jsonNamedReq = byName("JSON named example")
    expect(jsonNamedReq?.body.contentType).toBe("application/json")
    expect(jsonNamedReq?.body.body).toBe('"say \\"hi\\""')

    const jsonSchemaReq = byName("JSON schema example")
    expect(jsonSchemaReq?.body.contentType).toBe("application/ld+json")
    expect(jsonSchemaReq?.body.body).toBe('"linked data text"')

    const plainReq = byName("Plain text string")
    expect(plainReq?.body.contentType).toBe("text/plain")
    expect(plainReq?.body.body).toBe("hello")
  })
})
