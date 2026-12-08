
const jwt = require("jsonwebtoken");
require("dotenv").config();

const mySecretKey = process.env.mySecretKey

const authenticate = (req, res, next) => {

    try {

        // Get token from Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication token missing"
            });
        }

        // Extract token
        const token = authHeader.split(" ")[1];

        // Verify JWT token
        const decoded = jwt.verify(
            token,
            mySecretKey
        );

        console.log("Decoded token:", decoded);

        // Attach logged-in user information
        req.user = decoded;

        // Allow request to continue
        next();

    } catch (error) {

        console.error("Authentication error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });

    }

};

module.exports = authenticate;
