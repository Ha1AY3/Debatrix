import axios from "axios";

const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/auth`,
    withCredentials: true
})

export async function register(username, email, password){
    try{
        const response = await api.post("/register", {
            username, email, password
        })

        return response.data;
    }catch(err){
        throw err;
    }
}

export async function verifyEmail(token){
    try{
        const response = await api.get(`/verify-email?token=${token}`);

        return response.data;
    }catch(err){
        throw err;
    }
}

export async function login(email, password){
    try{
        const response = await api.post("/login", {
            email, password
        })

        return response.data;
    }catch(err){
        throw err;
    }
}

export async function getMe(){
    try{
        const response = await api.get("/");

        return response.data;
    }catch(err){
        throw err;
    }
}

export async function logout(){
    try{
        const response = await api.post("/logout");

        localStorage.removeItem('user');

        return response.data;
    }catch(err){
        throw err;
    }
}