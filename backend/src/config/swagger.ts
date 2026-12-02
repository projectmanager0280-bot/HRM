import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'PulseHR Enterprise HRM REST API',
      version: '1.0.0',
      description:
        'Complete REST API documentation for the PulseHR Human Resource Management System covering Auth, RBAC, Employees, Organization, Attendance, Leave, Payroll, Recruitment, Onboarding, Documents, Performance, Tasks, Announcements, Calendar, Assets, Training, Reports, Settings, and Audit Logs.',
    },
    servers: [
      {
        url: '/api/v1',
        description: 'API v1 Base URL',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/modules/**/*.routes.ts', './src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
