import axios from 'axios';

const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/match`,
    withCredentials: true
});

export async function createMatch(topic, positions, personalities) {
    const response = await api.post("/create", {
        topic,
        positions,
        personalities
    });

    return response.data;
}

export async function getRandomTopic() {
    const response = await api.get("/random");

    return response.data;
}

export async function startAftermath(matchId) {
    const response = await api.post(`/${matchId}/aftermath`);

    return response.data;
}

export async function getMatchHistory() {
    const response = await api.get("/history");

    return response.data;
}

export async function getMatchById(matchId) {
    const response = await api.get(`/fetch/${matchId}`);

    return response.data;
}

export async function deleteMatch(matchId) {
    const response = await api.delete(`/delete/${matchId}`);

    return response.data;
}