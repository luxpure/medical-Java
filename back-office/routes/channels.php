<?php

use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

/**
 * ✅ Middleware d'authentification pour les canaux privés
 */
Broadcast::routes(['middleware' => ['auth:sanctum']]);

/**
 * 🔔 Canal de notifications personnelles (déjà existant)
 */
Broadcast::channel('user.notifications.{userId}', function (User $user, $userId) {
    return (int) $user->idUtilisateur === (int) $userId;
});

/**
 * 🏨 Canal de notifications d'hôtel (déjà existant)
 */
Broadcast::channel('hotel.notifications.{hotelId}', function (User $user, $hotelId) {
    // Vérifier que l'utilisateur a bien un hôtel associé
    return $user->hotel && (int) $user->hotel->idHotel === (int) $hotelId;
});

/**
 * 📨 NOUVEAU : Canal de messages pour un hôtel spécifique
 * 
 * Autorise l'écoute uniquement si :
 * - L'utilisateur est authentifié
 * - L'utilisateur possède l'hôtel correspondant
 */
Broadcast::channel('hotel.{hotelId}.messages', function (User $user, $hotelId) {
    // Vérifier que l'utilisateur a un hôtel et que c'est le bon
    if (!$user->hotel) {
        return false;
    }

    $hasAccess = (int) $user->hotel->idHotel === (int) $hotelId;
    return $hasAccess;
});