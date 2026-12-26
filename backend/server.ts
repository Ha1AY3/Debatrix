import app from "./src/app.js";
import http from "http";
import { initSocket } from "./src/sockets/server.socket.js";
import { connectToDb } from "./src/config/database.js";

const httpServer = http.createServer(app);

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
    try {
        await connectToDb();

        initSocket(httpServer);

        httpServer.listen(PORT, "0.0.0.0", () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
}

startServer();