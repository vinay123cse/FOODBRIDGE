import pino from 'pino';

const dev = process.env.NODE_ENV === 'development';
export const logger = pino({
  level: process.env.NODE_ENV === 'test' ? 'silent' : process.env.LOG_LEVEL || 'info',
  redact: ['req.headers.cookie', 'req.headers.authorization', 'res.headers["set-cookie"]'],
  transport: dev ? { target: 'pino-pretty', options: { colorize: true } } : undefined,
});
