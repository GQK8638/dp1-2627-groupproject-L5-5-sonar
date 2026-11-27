import { useSyncExternalStore } from "react";
import { jwtDecode } from "jwt-decode";
import tokenService from "../services/token.service";

function subscribe(listener) {
    window.addEventListener("storage", listener);
    window.addEventListener("auth-changed", listener);
    return () => {
        window.removeEventListener("storage", listener);
        window.removeEventListener("auth-changed", listener);
    };
}

/**
 * Decodes the locally stored JWT (if any) into the current user's roles and username.
 *
 * @returns {{jwt: string|null, roles: string[], username: string|null}}
 */
export default function useAuth() {
    const jwt = useSyncExternalStore(subscribe, tokenService.getLocalAccessToken);
    if (!jwt) return { jwt: null, roles: [], username: null };

    const decoded = jwtDecode(jwt);
    return { jwt, roles: decoded.authorities, username: decoded.sub };
}
