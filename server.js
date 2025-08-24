// server.js
require("dotenv").config(); // env variables load kare

const { createServer } = require("http");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const host = process.env.HOST || "localhost";
const port = parseInt(process.env.PORT, 10) || 3000;

const app = next({ dev, hostname: host, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
    const httpServer = createServer((req, res) => {
        handle(req, res);
    });

    const io = new Server(httpServer, {
        cors: {
            origin: process.env.CLIENT_URL,
            methods: ["GET", "POST"],
        },
        transports: ["websocket", "polling"],
    });

    io.on("connection", (socket) => {
        console.log("🔌 Socket connected:", socket.id);

        socket.emit("welcome", "Hello from server");

        socket.on("chat", (msg) => {
            io.emit("chat", msg);
        });

        socket.on("disconnect", (reason) => {
            console.log("❌ Socket disconnected:", socket.id, reason);
        });
    });

    httpServer.listen(port, host, () => {
        console.log(`> Server running on http://${host}:${port}`);
    });
});
