import { jwtDecode } from "jwt-decode";

export const decodeAuthToken = (token) => {
    if (typeof token !== "string") {
        return null;
    }

    const parts = token.split(".");
    if (parts.length !== 3 || parts.some((part) => !part)) {
        return null;
    }

    try {
        return jwtDecode(token);
    } catch {
        return null;
    }
};
