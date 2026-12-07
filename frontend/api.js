export class APIError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

import { API_URL } from "./config.js";
import {
    getAccessToken,
    clearAuth
} from "./authState.js";

export async function apiFetch(
    path,
    { body, headers = {}, ...options } = {}
) {
    const token = getAccessToken();

    let response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            ...options,
            headers: {
                ...(body ? { "Content-Type": "application/json" } : {}),
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...headers
            },
            body: body ? JSON.stringify(body) : undefined
        });
    } catch {
        throw new APIError(
            "Не удалось подключиться к API. Запустите магазин командой npm start на порту 3000.",
            0
        );
    }

    let data = null;

    if (response.status !== 204) {
        const responseText = await response.text();
        if (responseText.trim()) {
            try {
                data = JSON.parse(responseText);
            } catch {
                throw new APIError(
                    `API вернул не JSON для ${path}. Откройте магазин через http://localhost:3000/ или проверьте запуск сервера.`,
                    response.status
                );
            }
        }
    }

    if (response.status === 401) {
        clearAuth();
    }

    if (!response.ok) {
        throw new APIError(
            data?.message ?? data?.error ?? `HTTP ${response.status}`,
            response.status
        );
    }

    return data;
}
