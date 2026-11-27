export default () => ({
  port: parseInt(process.env.API_PORT || '3001', 10),
  corsOrigins: process.env.CORS_ORIGINS || 'http://localhost:3000',
  jwt: {
    secret: process.env.JWT_SECRET || 'dev_secret_enterprise_rag_platform_key',
    accessExpiry: process.env.JWT_ACCESS_TOKEN_EXPIRY || '15m',
    refreshExpiry: process.env.JWT_REFRESH_TOKEN_EXPIRY || '7d',
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '10', 10),
  },
  database: {
    url: process.env.DATABASE_URL,
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },
  aiService: {
    url: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  },
  upload: {
    maxSize: parseInt(process.env.FILE_UPLOAD_MAX_SIZE || '10485760', 10), // 10MB default
    dest: process.env.FILE_UPLOAD_PATH || './uploads',
  },
  throttle: {
    ttl: 60000,
    limit: 120,
  },
});
