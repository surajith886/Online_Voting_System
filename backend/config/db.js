import mongoose from 'mongoose';

export async function connectDB() {
  const mongoUri =
    process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ssvoting';

  if (!process.env.MONGO_URI) {
    console.warn(
      'MONGO_URI not set in environment, falling back to mongodb://127.0.0.1:27017/ssvoting'
    );
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    throw err;
  }
}


