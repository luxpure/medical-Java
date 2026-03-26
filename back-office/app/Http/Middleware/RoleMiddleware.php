<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, $role)
    {
        $user = $request->user();
        if (!$user || $user->role !== $role) {
            return response()->json([
                'status' => 'error',
                'message' => 'Accès refusé. Ce rôle est requis : '.$role,
            ], 403);
        }

        return $next($request);
    }
}
