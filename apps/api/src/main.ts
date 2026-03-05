import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import type { Application, Request, Response } from 'express';
import {
  adminLoginHandler,
  createAdminEventHandler,
  getAdminEventHandler,
  listAdminEventsHandler,
  patchAdminEventHandler
} from './modules/events/admin-events.handlers';
import {
  getPublicEventHandler,
  getPublicPhotosHandler,
  markDeviceSeenHandler
} from './modules/events/public-events.handlers';
import { exportEventPhotosHandler, generateEventQrHandler } from './modules/events/qr-export.handlers';
import { uploadCompleteHandler, uploadInitHandler } from './modules/uploads/upload.handlers';

export function healthHandler(_req: Request, res: Response) {
  return res.status(200).json({ status: 'ok' });
}

export function buildServer(): Application {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(cookieParser());

  app.get('/health', healthHandler);
  app.post('/admin/login', adminLoginHandler);
  app.post('/admin/events', createAdminEventHandler);
  app.get('/admin/events', listAdminEventsHandler);
  app.get('/admin/events/:id', getAdminEventHandler);
  app.patch('/admin/events/:id', patchAdminEventHandler);
  app.post('/admin/events/:id/qr', generateEventQrHandler);
  app.get('/admin/events/:id/export', exportEventPhotosHandler);
  app.get('/e/:slug', getPublicEventHandler);
  app.get('/e/:slug/photos', getPublicPhotosHandler);
  app.post('/e/:slug/upload/init', uploadInitHandler);
  app.post('/e/:slug/upload/complete', uploadCompleteHandler);
  app.post('/e/:slug/device/seen', markDeviceSeenHandler);

  return app;
}

if (process.env.NODE_ENV !== 'test') {
  const port = Number(process.env.PORT || 4000);
  buildServer().listen(port, () => {
    console.log(`api listening on ${port}`);
  });
}
