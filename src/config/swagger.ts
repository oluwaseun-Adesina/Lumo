import swaggerJSDoc from "swagger-jsdoc";

const options: swaggerJSDoc.Options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Lumo API",
            version: "1.0.0",
            description: "API documentation for Lumo",
        },
    },
    servers: [
        {
            url: "http://localhost:3000/api",
        },
    ],
    apis: ["./src/routes/*.ts"],
};

export const swaggerSpec = swaggerJSDoc(options);