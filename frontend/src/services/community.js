import api from "./api";

export const getCommunityUsers = async ({ page = 0, size = 6, search = "" } = {}) => {
    const params = { page, size };
    if (search && search.trim()) {
        params.search = search.trim();
    }
    const res = await api.get("/community/users", { params });
    return res.data;
};

export async function getFriendships() {
    const response = await api.get("/community/friendships");
    return response.data;
}

export async function sendFriendRequest(recipientId) {
    const response = await api.post(`/community/friendships/${recipientId}`);
    return response.data;
}

export function acceptFriendRequest(id) {
    return api.patch(`/community/friendships/requests/${id}/accept`);
}

export function rejectFriendRequest(id) {
    return api.delete(`/community/friendships/requests/${id}`);
}

export function removeFriend(id) {
    return api.delete(`/community/friendships/${id}`);
}

export const PRESENCE_INTERVAL_MS = 30_000;

export function sendPresence(signal) {
    return api.put("/community/presence", null, { signal });
}

export async function getFriendsPresence(signal) {
    const response = await api.get("/community/presence/friends", { signal });
    return response.data;
}
