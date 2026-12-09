
const jwt = require("jsonwebtoken");

module.exports = (io) => {
    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error("Authentication token required"));
            }

            const decoded = jwt.verify(
                token,
                process.env.mySecretKey
            );

            const userId = Number(decoded.userId);

            if (!Number.isInteger(userId) || userId <= 0) {
                return next(new Error("Invalid user ID"));
            }

            socket.userId = userId;

            next();

        } catch (error) {
            console.error("Socket authentication error:", error.message);
            next(new Error("Invalid or expired token"));
        }
    });
}