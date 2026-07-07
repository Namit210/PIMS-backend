const router = require('express').Router();
const User = require('../models/UserSchema');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Signup / Register route
const registerUser = async (req, res) => {
    const { name, email, password, role, adminSecret } = req.body;

    try {
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'All fields are required', success: false });
        }
        
        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
            return res.status(400).json({ message: 'Email already exists', success: false });
        }

        // Validate Admin Secret Code if requesting admin registration
        const userRole = role || 'user';
        if (userRole === 'admin') {
            if (!adminSecret || adminSecret !== process.env.ADMIN_SECRET) {
                return res.status(400).json({ message: 'Invalid Admin Secret Key', success: false });
            }
        }

        const newUser = new User({ name, email, password, role: userRole });
        await newUser.save();

        const token = jwt.sign(
            { id: newUser._id },
            process.env.JWT_SECRET,
            { expiresIn: parseInt(process.env.JWT_EXPIRATION) || 86400 }
        );

        const userObj = newUser.toObject();
        delete userObj.password;

        res.status(201).json({ 
            message: 'User registered successfully', 
            token, 
            user: userObj, 
            success: true 
        });
    } catch (error) {
        console.error('SIGNUP ERROR:', error);
        res.status(500).json({ message: 'Error registering user', error: error.message, success: false });
    }
};

router.post('/signup', registerUser);

// Login route
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required', success: false });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials', success: false });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials', success: false });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: parseInt(process.env.JWT_EXPIRATION) || 86400 }
        );

        const userObj = user.toObject();
        delete userObj.password;

        res.status(200).json({ 
            message: 'Login successful', 
            token, 
            user: userObj, 
            success: true 
        });
    } catch (error) {
        console.error('LOGIN ERROR:', error);
        res.status(500).json({ message: 'Error logging in', error: error.message, success: false });
    }
});

module.exports = router;