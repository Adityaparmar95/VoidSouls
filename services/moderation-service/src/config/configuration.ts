export default () => ({
  port: parseInt(process.env.PORT || "4004", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  databaseUrl: process.env.DATABASE_URL,
  moderationModelEndpoint: process.env.MODERATION_MODEL_ENDPOINT,
  presidioEndpoint: process.env.PRESIDIO_ENDPOINT,
  geminiApiKey: process.env.GEMINI_API_KEY,
  claudeApiKey: process.env.CLAUDE_API_KEY,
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
