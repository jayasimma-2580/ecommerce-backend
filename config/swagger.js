import swaggerAutogen from 'swagger-autogen';

const doc = {
  info: {
    title: 'Ecommerce API',
    description: 'Auto-generated Swagger Docs',
  },
  host: 'localhost:5000',
  schemes: ['http'],
  securityDefinitions: {
    bearerAuth: {
      type: 'apiKey',
      name: 'Authorization',
      in: 'header',
      description: "Enter JWT token: Bearer <token>",
    },
  },
};

const outputFile = './swagger-output.json';
const endpointsFiles = ['../app.js']; // it scans ALL routes from app.js automatically

swaggerAutogen()(outputFile, endpointsFiles, doc);
