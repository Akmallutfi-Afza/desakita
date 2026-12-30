const express = require('express');
const { NestFactory } = require('@nestjs/core');
const { ExpressAdapter } = require('@nestjs/platform-express');
const { AppModule } = require('../dist/app.module');

const server = express();
let appReady = null;

function bootstrap() {
  if (!appReady) {
    appReady = (async () => {
      const app = await NestFactory.create(AppModule, new ExpressAdapter(server));
      app.setGlobalPrefix('api');
      app.enableCors();
      await app.init();
      return app;
    })();
  }
  return appReady;
}

// Entry point serverless function untuk Vercel
module.exports = async function handler(req, res) {
  try {
    await bootstrap();
    server(req, res);
  } catch (error) {
    console.error('Gagal menjalankan NestJS:', error);
    res.status(500).json({ message: 'Server gagal dijalankan.' });
  }
};
