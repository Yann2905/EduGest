<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class RoleMiddleware
{
    // ...$roles permet de recevoir plusieurs rôles séparés par virgule
    // ex: role:educateur,secretaire → $roles = ['educateur', 'secretaire']
    public function handle(Request $request, Closure $next, string ...$roles): mixed
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'Non authentifié'], 401);
        }

        // Super admin a accès à tout
        if ($user->role === 'super_admin') {
            return $next($request);
        }

        // Vérifie si le rôle de l'utilisateur est dans la liste
        if (in_array($user->role, $roles)) {
            return $next($request);
        }

        // Directeur a accès aux routes educateur, secretaire, professeur
        if ($user->role === 'directeur' &&
            count(array_intersect($roles, [
                'directeur', 'educateur', 'secretaire', 'professeur'
            ])) > 0) {
            return $next($request);
        }

        // est_professeur = true → accès routes professeur
        if ($user->est_professeur === true && in_array('professeur', $roles)) {
            return $next($request);
        }

        return response()->json(['message' => 'Accès non autorisé'], 403);
    }
}