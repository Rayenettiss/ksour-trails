const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Ksour Trails API',
      version: '1.0.0',
      description:
        'API REST de Ksour Trails : circuits patrimoniaux dans les ksour du Sud tunisien.',
    },
    servers: [{ url: 'http://localhost:5000', description: 'Local / Docker' }],
    tags: [
      { name: 'Auth', description: 'Inscription et connexion (JWT)' },
      { name: 'Ksour', description: 'Gestion des ksour' },
      { name: 'Circuits', description: 'Circuits composés de ksour ordonnés' },
      { name: 'Guides', description: 'Guides locaux (lecture publique, gestion admin)' },
      { name: 'Départs', description: 'Départs des circuits (gestion par le guide propriétaire ou l\'admin)' },
      { name: 'Réservations', description: 'Réservations de places sur un départ (voyageur, guide du départ, admin)' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: { message: { type: 'string', example: 'Ksar introuvable' } },
        },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};

module.exports = swaggerJsdoc(options);
