
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

let io;

const initializeSocket = (server) => {
    io = new Server(server, {
        cors: {
            // Change this if your frontend runs on another port
            origin: process.env.CLIENT_URL || "http://127.0.0.1:5500",
            methods: ["GET", "POST"]
        }
    });

    // Authenticate every Socket.IO connection
    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error("Authentication token required"));
            }

            // Must be the same secret used when creating the JWT
            const decoded = jwt.verify(
                token,
                process.env.mySecretKey
            );

            const userId = Number(decoded.userId);

            if (!Number.isInteger(userId) || userId <= 0) {
                return next(new Error("Invalid user ID in token"));
            }

            socket.userId = userId;

            next();

        } catch (error) {
            console.error("Socket authentication error:", error.message);
            next(new Error("Invalid or expired token"));
        }
    });

    io.on("connection", (socket) => {
        const userId = socket.userId;

        // Each user joins their own private room
        socket.join(String(userId));

        console.log(`User ${userId} connected to Socket.IO`);
        console.log("Socket ID:", socket.id);

        socket.on("disconnect", (reason) => {
            console.log(`User ${userId} disconnected:`, reason);
        });
    });

    return io;
};

// Get Socket.IO instance from other files
const getIO = () => {
    if (!io) {
        throw new Error("Socket.IO has not been initialized");
    }

    return io;
};

module.exports = {
    initializeSocket,
    getIO
};
