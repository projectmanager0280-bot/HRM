import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './database/prisma';

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`PulseHR Backend running on http://localhost:${env.port}`);
  console.log(`Swagger API Docs available at http://localhost:${env.port}/api-docs`);
});

const shutdown = async () => {
  console.log('Shutting down server gracefully...');
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
