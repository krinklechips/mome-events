import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import type { Application, Request, Response } from 'express';

export function healthHandler(_req: Request, res: Response) {
  return res.status(200).json({ status: 'ok' });
}

export function buildServer(): Application {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(cookieParser());

  app.get('/health', healthHandler);

  return app;
}

if (process.env.NODE_ENV !== 'test') {
  const port = Number(process.env.PORT || 4000);
  buildServer().listen(port, () => {
    console.log(`api listening on ${port}`);
  });
}
