import { connectDB } from '../server/src/config/db.js';
import { createApp } from '../server/src/app.js';

const app = createApp();

export default async function handler(req, res) {
  const urlPath = (req.url || '').split('?')[0];

  if (urlPath !== '/api/health') {
    try {
      await connectDB();
    } catch (err) {
      res.statusCode = err.statusCode || 503;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(
        JSON.stringify({
          message: err.message || 'Database connection failed',
        })
      );
      return;
    }
  }

  return app(req, res);
}
