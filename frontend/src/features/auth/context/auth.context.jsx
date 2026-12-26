import { createContext, useEffect, useState } from "react";
import { getMe, login, logout, register, verifyEmail } from "../services/auth.api";
import { disconnectSocket, socketConnection } from "../services/socket.service";


export const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [socket, setSocket] = useState(null);

    async function handleRegister(username, email, password) {
        try {
            const data = await register(username, email, password);

            return data;
        } catch (err) {
            throw err;
        } finally {
            setLoading(false);
        }
    }

    async function handleEmailVerification(token) {
        try {
            const data = await verifyEmail(token);

            return data;
        } catch (err) {
            throw err;
        } finally {
            setLoading(false);
        }
    }

    async function handleLogin(email, password) {
        try {
            const data = await login(email, password);

            setUser(data.user);

            return data;
        } catch (err) {
            throw err;
        } finally {
            setLoading(false);
        }
    }

    async function handleGetMe() {
        try {
            const data = await getMe();

            setUser(data.user);

            return data;
        } catch (err) {
            throw err;
        } finally {
            setLoading(false);
        }
    }

    async function handleLogout() {
        try {
            const data = await logout();
            setUser(null);

            return data;
        } catch (err) {
            throw err;
        } finally {
            setLoading(false);
        }
    }

    const isAuthenticated = !!user;

    useEffect(() => {
        handleGetMe();
    }, []);

    useEffect(() => {
        if (user) {
            const activeSocket = socketConnection();
            setSocket(activeSocket);
        } else {
            disconnectSocket();
            setSocket(null);
        }
    }, [user]);

    return (
        <AuthContext.Provider value={{ user, socket, loading, isAuthenticated, handleRegister, handleEmailVerification, handleLogin, handleGetMe, handleLogout }}>
            {children}
        </AuthContext.Provider>
    )
}