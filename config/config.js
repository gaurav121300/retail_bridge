// Configuration variables (in a real app, load from .env)

const config = {
  // You should use a strong, long secret in production
  JWT_SECRET: "your-super-strong-jwt-secret-key-12345",
  // Mock URI for demonstration purposes
  MONGO_URI:
    "mongodb+srv://gaurab:gaurab123@cluster0.ygnv4yj.mongodb.net/?appName=Cluster0",
  PORT: 5000,
};

module.exports = config;
