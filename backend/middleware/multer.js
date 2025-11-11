// middleware/multer.js

const multer = require('multer');

// File ko server par save nahi karna hai, bas memory mein rakho
const storage = multer.memoryStorage();

// Multer ko is storage ke sath "chalu" karo
const upload = multer({ storage: storage });

// Is "uploader" ko export karo
module.exports = upload;