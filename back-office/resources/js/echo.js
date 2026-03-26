import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

window.Echo = new Echo({
    broadcaster: 'pusher', // Important: 'pusher' et non 'reverb'
    key: 'zcgadifjgsqksccujq4h', // Votre app key
    wsHost: 'localhost',
    wsPort: 8080,
    wssPort: 8080,
    forceTLS: false,
    cluster: '', // Laissez vide pour Reverb
    enabledTransports: ['ws', 'wss'],
    authEndpoint: '/broadcasting/auth',
});