// 1. Hum apne "Storeroom Manager" (mongoose) ko bulate hain
const mongoose = require('mongoose');

// 2. Hum apni "Secret Code Machine" (bcryptjs) ko bulate hain
const bcrypt = require('bcryptjs');

// 3. Hum "Registration Form" (Schema) banana shuru karte hain
const userSchema = new mongoose.Schema(
    {
        // Form ki pehli field: Naam
        name: {
            type: String, // Yeh text (String) hona chahiye
            required: true, // Yeh zaroori (required) hai
        },
        
        // Form ki doosri field: Email
        email: {
            type: String,
            required: true,
            unique: true, // Har user ka email alag (unique) hona chahiye
        },
        
        // Form ki teesri field: Password
        password: {
            type: String,
            required: true,
        },
        
        // Form ki chauthi field: Role (Woh Client hai ya Freelancer)
        role: {
            type: String,
            required: true,
            enum: ['Client', 'Freelancer'], // User bas in dono mein se ek hi choose kar sakta hai
            default: 'Freelancer', // Agar user choose na kare, toh usko Freelancer bana do
        },
    },
    {
        // 4. Yeh Mongoose ko batata hai ki "kab bana" aur "kab update hua" ka time save karo
        timestamps: true,
    }
);

// --- YEH SABSE ZAROORI HAI ---
// 5. User ko database mein "Save" karne se "Pehle" (pre) yeh function chalao
userSchema.pre('save', async function (next) {
    
    // Agar password change nahi hua hai (jaise user ne sirf naam update kiya),
    // toh password ko dobara scramble mat karo
    if (!this.isModified('password')) {
        next();
    }
    
    // 1. "Salt" (secret code ka hissa) banao
    const salt = await bcrypt.genSalt(10); // 10 number 'strength' hai
    
    // 2. User ke password ko 'salt' ke saath milakar "Scramble" (hash) kardo
    this.password = await bcrypt.hash(this.password, salt);
});

// 6. Is "Form" (Schema) ko ek "Model" (file) mein badal do
// Ab hum is 'User' naam se database mein cheezein save kar payenge
const User = mongoose.model('User', userSchema);

// 7. Is Model ko baaki project mein use karne ke liye "Bahar Bhejo" (export)
module.exports = User;