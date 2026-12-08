require('dotenv').config();

const app = require('./app');
const connectDatabase = require('./config/database');
const { getJwtSecret } = require('./utils/tokenUtils');

const PORT = process.env.PORT || 5000;

/**
 * Validate configuration, connect to MongoDB, and start the Express server.
 */
const startServer = async () => {
  try {
    getJwtSecret();
    await connectDatabase();

    const server = app.listen(PORT, () => {
      console.log(
        `Suraj.dev server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
      );
    });

    server.on('error', (error) => {
      console.error(`Server error: ${error.message}`);
      process.exit(1);
    });
  } catch (error) {
    console.error(`Server startup failed: ${error.message}`);
    process.exit(1);
  }
};

startServer();
