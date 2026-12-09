const WebSocket = require("ws");
const jwt = require("jsonwebtoken");

const mySecretKey = process.env.mySecretKey

const clients = new Map();

const initializeWebSocket = (server) => {

    console.log("Initializing WebSocket server...");

    const wss = new WebSocket.Server({
        server,
        path: "/ws"
    });

    console.log("WebSocket server initialized");

    wss.on("connection", (ws, req) => {

        console.log("New WebSocket connection received!");

        try {
            const url = new URL(req.url, "http://localhost");
            const token = url.searchParams.get("token");

            console.log("Token received:", !!token);

            if (!token) {
                ws.close(1008, "Authentication required");
                return;
            }

            const decoded = jwt.verify(token, mySecretKey);

            const userId = Number(decoded.userId);

            console.log("Authenticated user ID:", userId);

            if (!Number.isInteger(userId) || userId <= 0) {
                ws.close(1008, "Invalid user");
                return;
            }

            if (!clients.has(userId)) {
                clients.set(userId, new Set());
            }

            clients.get(userId).add(ws);

            console.log(`User ${userId} connected to WebSocket`);
            console.log("Clients:", clients);

            ws.on("close", () => {

                const userConnections = clients.get(userId);

                if (userConnections) {
                    userConnections.delete(ws);

                    if (userConnections.size === 0) {
                        clients.delete(userId);
                    }
                }

                console.log(`User ${userId} disconnected`);
                console.log("Updated clients:", clients);
            });

        } catch (error) {
            console.error("WebSocket authentication error:", error.message);
            ws.close(1008, "Invalid token");
        }
    });

    return wss;
};


// Send data to all active connections of a particular user
const sendToUser = (userId, data) => {

    const userConnections = clients.get(Number(userId));

    if (!userConnections) return;

    userConnections.forEach((client) => {

        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
        }

    });
};

module.exports = {
    initializeWebSocket,
    sendToUser
};