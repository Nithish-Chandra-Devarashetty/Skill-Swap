const mongoose = require('mongoose');

async function connectDB() {
  let uri = process.env.MONGO_URI;
  const dbName = process.env.MONGO_DB || undefined;

  // If no URI provided, allow a safe fallback in non-production (developer convenience).
  if (!uri) {
    if (process.env.NODE_ENV !== 'production') {
      // Prefer explicit local override, otherwise use a sensible default
      uri = process.env.MONGO_URI_LOCAL || 'mongodb://127.0.0.1:27017';
      console.warn(
        'MONGO_URI not set. Falling back to local MongoDB at',
        uri,
        '(dev only). To connect to Atlas set MONGO_URI in your .env using backend/.env.example.'
      );
    } else {
      if ((process.env.ALLOW_NO_DB || 'false').toLowerCase() === 'true') {
        console.warn('MONGO_URI not set. Starting without DB connection (ALLOW_NO_DB=true).');
        return;
      }
      throw new Error('MONGO_URI is not set');
    }
  } else {
    // Detect common placeholder patterns which indicate the user didn't fill .env.example
    const placeholderPattern = /<.+>|<username>|<password>|<cluster-url>/i;
    if (placeholderPattern.test(uri)) {
      throw new Error(
        'MONGO_URI appears to contain placeholder values (for example: <username>, <password>). Please set a valid MONGO_URI in your .env file. See backend/.env.example for the expected format.'
      );
    }
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    dbName,
  });
  console.log('MongoDB connected');
}

module.exports = { connectDB };
