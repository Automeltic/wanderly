import express, { Response, NextFunction, Request } from 'express';
import { ApolloServer } from 'apollo-server-express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import { config } from './config';
import { connectRedis } from './services/redis';
import { typeDefs } from './graphql/typeDefs';
import { resolvers } from './graphql/resolvers';
import { authenticateToken, AuthRequest, getGraphQLContext } from './middleware/auth';

async function startServer() {
  const app = express();
  const httpServer = createServer(app);

  // Redis
  await connectRedis();

  // Middleware
  app.use(helmet({ crossOriginEmbedderPolicy: false, contentSecurityPolicy: false }));
  app.use(cors({ origin: config.frontendUrl, credentials: true }));
  app.use(morgan('dev'));
  app.use(cookieParser());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Rate limiting
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later.' },
  });
  app.use('/graphql', limiter);

  // Auth middleware
  app.use((req: any, _res: any, next: any) => {
    authenticateToken(req, _res, next);
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), uptime: process.uptime() });
  });

  // Upload endpoint (stub)
  app.post('/api/upload', (req: any, res: any) => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    res.json({ message: 'Upload endpoint ready', userId: req.user.userId });
  });

  // Webhook endpoint for booking services
  app.post('/api/webhooks/booking', (req, res) => {
    const { provider, event, data } = req.body || {};
    console.log(`Webhook received from ${provider}: ${event}`, data);
    res.json({ received: true });
  });

  // Apollo Server
  const apolloServer = new ApolloServer({
    typeDefs,
    resolvers,
    context: getGraphQLContext,
    introspection: config.nodeEnv !== 'production',
    csrfPrevention: true,
    cache: 'bounded',
  });

  await apolloServer.start();
  apolloServer.applyMiddleware({ app: app as any, path: '/graphql', cors: false });

  // Socket.io
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: config.frontendUrl,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    path: '/ws',
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (token) {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token as string, config.jwt.secret);
        (socket as any).data.user = decoded;
      } catch {
        // Continue without auth for socket
      }
    }
    next();
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.on('join:itinerary', (itineraryId: string) => {
      socket.join(`itinerary:${itineraryId}`);
      console.log(`Socket ${socket.id} joined itinerary ${itineraryId}`);
    });

    socket.on('leave:itinerary', (itineraryId: string) => {
      socket.leave(`itinerary:${itineraryId}`);
    });

    socket.on('itinerary:edit', (data: { itineraryId: string; changes: Record<string, unknown> }) => {
      socket.to(`itinerary:${data.itineraryId}`).emit('itinerary:updated', {
        userId: ((socket as any).data?.user as any)?.userId || 'anonymous',
        changes: data.changes,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  // Start server
  httpServer.listen(config.port, () => {
    console.log(`🚀 Wanderly backend running on http://localhost:${config.port}`);
    console.log(`📡 GraphQL endpoint: http://localhost:${config.port}/graphql`);
    console.log(`🔌 WebSocket endpoint: http://localhost:${config.port}/ws`);
  });

  return { app, httpServer, apolloServer, io };
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

export default startServer;
