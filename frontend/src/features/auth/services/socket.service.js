import {io} from "socket.io-client";

let socket = null;

export function socketConnection(){
    if (socket) return socket;
    socket = io(import.meta.env.VITE_API_URL, {
        withCredentials: true,
        transports: ["websocket", "polling"]
    })

    socket.on("connect", () => {
        console.log("Connected to socket.io server");
    })

    socket.on("connect_error", (error) => {
        console.error("Socket connection failed:", error.message);
    });

    return socket;
}

export function getSocket() {
    return socket;
}

export function disconnectSocket(){
    if(socket){
        socket.disconnect();
        socket = null;
    }
}
