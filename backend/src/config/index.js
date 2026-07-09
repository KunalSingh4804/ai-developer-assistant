export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  clientLoginPath: process.env.CLIENT_LOGIN_PATH || '/login',
  clientAuthSuccessPath: process.env.CLIENT_AUTH_SUCCESS_PATH || '/app',
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-change-me',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  github: {
    clientId: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackUrl: process.env.GITHUB_CALLBACK_URL || 'http://localhost:5000/api/auth/github/callback',
    demoUsername: process.env.GITHUB_DEMO_USERNAME,
    demoUserId: process.env.GITHUB_DEMO_ID,
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY,
  },
};
