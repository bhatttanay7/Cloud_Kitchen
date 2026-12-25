const API_URL = import.meta.env.VITE_API_URL ?? "";
export function getAuthToken() {
    return localStorage.getItem("ck-token") || sessionStorage.getItem("ck-token");
}
export function storeAuthToken(token, rememberMe) {
    localStorage.removeItem("ck-token");
    sessionStorage.removeItem("ck-token");
    (rememberMe ? localStorage : sessionStorage).setItem("ck-token", token);
}
export function clearAuthToken() {
    localStorage.removeItem("ck-token");
    sessionStorage.removeItem("ck-token");
}
export async function api(path, options = {}) {
    const token = getAuthToken();
    const response = await fetch(`${API_URL}/api${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });
    if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error ?? `Request failed (${response.status}).`);
    }
    if (response.status === 204)
        return undefined;
    return response.json();
}
