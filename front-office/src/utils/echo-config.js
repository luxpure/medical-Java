// src/utils/echo-config.js
import Echo from "laravel-echo";
import Pusher from "pusher-js";

window.Pusher = Pusher;

export const initEcho = () => {
    const authToken = localStorage.getItem("authToken");
    
    
    if (!authToken) {
        console.warn("⏳ Echo non initialisé - token manquant");
        return null;
    }

    // ✅ Utiliser exactement les mêmes valeurs que le backend
    const config = {
        broadcaster: "reverb",
        key: import.meta.env.VITE_REVERB_APP_KEY,
        wsHost: import.meta.env.VITE_REVERB_HOST || "127.0.0.1",
        wsPort: import.meta.env.VITE_REVERB_PORT || 8081,
        wssPort: import.meta.env.VITE_REVERB_PORT || 8081,
        forceTLS: (import.meta.env.VITE_REVERB_SCHEME || "http") === "https",
        enabledTransports: ["ws"],
        disableStats: true,
        
        authEndpoint: `${import.meta.env.VITE_API_URL}/broadcasting/auth`,
        auth: {
            headers: {
                Authorization: `Bearer ${authToken}`,
                Accept: "application/json",
            },
        },
    };


    const echoInstance = new Echo(config);

    return echoInstance;
};