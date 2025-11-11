const express = require('express');
const app = express();
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

app.use(cors());
app.use(express.json());
const authRoutes = require('./routes/auth'); 
const profileRoutes = require('./routes/profile');
const postRoutes = require('./routes/post');
const gigRoutes = require('./routes/gigs');
const uploadRoutes = require('./routes/upload');
const applicationRoutes = require('./routes/applications'); // Naya route import karein
dotenv.config();

const PORT = 5000;
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/gigs', gigRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/applications', applicationRoutes);

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected sucessfully!");
    } catch (error) {
        console.error("MongoDB connection error", error.message);
        process.exit(1); 
    }
};

connectDB();


app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}!`);
});