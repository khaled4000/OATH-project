module.exports = {
  // Frontend URL for email verification links
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:5173",
  // Available environments
  ENVIRONMENTS: {
    development: "http://localhost:5173",
    production: process.env.FRONTEND_URL || "https://yourdomain.com",
  },
};
