import mongoose from 'mongoose';


export const connectDB = async () => {
    try {
        const connect = await mongoose.connect(process.env.MONGO_URI);
        if (connect) {
            console.log('Database connected: ', connect.connection.name);
        }
    } catch (err) {
        console.log(err);
        process.exit(1);
    }
}