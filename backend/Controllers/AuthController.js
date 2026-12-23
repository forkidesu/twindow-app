import bcrypt from "bcryptjs";
import User from '../Models/UserModel.js';
import { createSecretToken } from "../util/SecretToken.js";

// usernames/passwords must be plain strings (blocks {"$ne": null} style queries)
const isText = (value) => typeof value === "string" && value.trim() !== "";

export const Login = async (req, res) => {

try {
    const { username, password } = req.body;
        if (!isText(username) || !isText(password)) {
            return res.status(400).json({ message: "Username and password are required" });
        }
        const existingUser = await User.findOne({ username: username.trim() });
        if (!existingUser) {
            return res.status(400).json({ message: "User doesn't exist" });
        }

    const isMatch = await bcrypt.compare(password, existingUser.password)
           if (!isMatch) {
      return res.status(400).json({ message: "Invalid username or password" });
    }
         const token = createSecretToken(existingUser._id)
   res.status(200).json({
      message: "Login successful",
      user: {
        id: existingUser._id,
        username: existingUser.username,
      },
      token, //returning token 
    });
} catch (err) {
            console.error(err);
            res.status(500).json({ message: "Server error" });
}
};


export const Signup = async (req, res) => {
    try {
        const { password } = req.body;
        if (!isText(req.body.username)) {
            return res.status(400).json({ message: "Username is required" });
        }
        const username = req.body.username.trim();
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }
        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({ message: "Password must be at least 8 characters" });
        }
        // bcrypt ignores everything after 72 bytes
        if (bcrypt.truncates(password)) {
            return res.status(400).json({ message: "Password is too long" });
        }
        const saltRounds = 10;  // Number of hashing rounds 
        const hashedPassword = await bcrypt.hash(password, saltRounds)
        const newUser = new User({
            username,
            password: hashedPassword
        });
        await newUser.save();
        const token = createSecretToken(newUser._id);
        res.status(201).json({
            message: "User created successfully",
            user: { id: newUser._id, username: newUser.username, },
            token
        });
    } catch (err) {
        // someone took the name between the check and the save
        if (err.code === 11000) {
            return res.status(400).json({ message: "User already exists" });
        }
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
}


export const VerifyUser = async (req, res) => {
  res.status(200).json({
    message: "User is authenticated",
    isAuthenticated: true,
    user: {
      id: req.user._id,
      username: req.user.username,
    },
  });
};

export const Logout = async (req, res) => {
  res.clearCookie("token");
  res.status(200).json({ message: "Logout successful" });
};