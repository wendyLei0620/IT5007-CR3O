import mongoose from 'mongoose';

async function connectDB(uri: string) {
    try {
        await mongoose.connect(uri);
        console.log('MongoDB connected');
    } catch (err) {
        console.error('MongoDB connection error:', err);
        throw err;
    }
}

export default connectDB;