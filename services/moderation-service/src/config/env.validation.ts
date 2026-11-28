import * as Joi from "joi";

export const envValidation = (config: Record<string, unknown>) => {
  const schema = Joi.object({
    NODE_ENV: Joi.string().valid("development", "production", "test").default("development"),
    PORT: Joi.number().default(4004),
    DATABASE_URL: Joi.string().uri().required(),
    MODERATION_MODEL_ENDPOINT: Joi.string().uri().optional(),
    PRESIDIO_ENDPOINT: Joi.string().uri().optional(),
    GEMINI_API_KEY: Joi.string().optional(),
    CLAUDE_API_KEY: Joi.string().optional(),
    AUTH0_DOMAIN: Joi.string().uri().optional(),
    AUTH0_CLIENT_ID: Joi.string().optional(),
    AUTH0_CLIENT_SECRET: Joi.string().optional(),
    AUTH0_ISSUER_BASE_URL: Joi.string().uri().optional(),
    AUTH0_AUDIENCE: Joi.string().optional(),
    CORS_ORIGIN: Joi.string().default("*"),
  });

  const { error, value } = schema.validate(config, {
    abortEarly: false,
    allowUnknown: true,
  });

  if (error) {
    throw new Error(`Environment validation error: ${error.message}`);
  }

  return value;
};
