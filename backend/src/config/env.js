// Reads configuration from environment variables (from .env when run with `npm start`,
// or from docker-compose). The app never runs with an insecure default for a secret.

const required = ['MONGODB_URI', 'JWT_SECRET'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
    console.error(`Missing required environment variables: ${missing.join(', ')}. See .env.example.`);
    process.exit(1);
}

module.exports = {
    port: Number(process.env.PORT) || 5000,
    mongoUri: process.env.MONGODB_URI,
    dbName: 'comp3123_assignment2',
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
    // The only website allowed to call this API from a browser (the React app)
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000'
};
