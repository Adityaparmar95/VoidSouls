export default () => ({
  port: parseInt(process.env.PORT || "4002", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  databaseUrl: process.env.DATABASE_URL,
  encryptedDbUrl: process.env.ENCRYPTED_DB_URL,
  encryptionMasterKey: process.env.ENCRYPTION_MASTER_KEY,
  auth: {
    domain: process.env.AUTH0_DOMAIN,
    clientId: process.env.AUTH0_CLIENT_ID,
    clientSecret: process.env.AUTH0_CLIENT_SECRET,
    issuer: process.env.AUTH0_ISSUER_BASE_URL,
    audience: process.env.AUTH0_AUDIENCE,
  },
  cors: {
    origin: process.env.CORS_ORIGIN || "*",
  },
});
