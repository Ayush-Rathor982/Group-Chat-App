const WebSocket = require("ws");
const jwt = require("jsonwebtoken");

const clients = new Map();

const initializeWebSocket = (server) => {

    const wss = new WebSocket.Server({
        server,
        path: "/ws"
    });

    wss.on("connection", (ws, req) => {

        try {
            const url = new URL(req.url, "http://localhost");
            const token = url.searchParams.get("token");

            if (!token) {
                ws.close(1008, "Authentication required");
                return;
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            const userId = Number(decoded.id);

            if (!Number.isInteger(userId) || userId <= 0) {
                ws.close(1008, "Invalid user");
                return;
            }

            // Store this user's connection
            if (!clients.has(userId)) {
                clients.set(userId, new Set());
            }

            clients.get(userId).add(ws);

            console.log(`User ${userId} connected to WebSocket`);

            ws.on("close", () => {

                const userConnections = clients.get(userId);

                if (userConnections) {
                    userConnections.delete(ws);

                    if (userConnections.size === 0) {
                        clients.delete(userId);
                    }
                }

                console.log(`User ${userId} disconnected`);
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