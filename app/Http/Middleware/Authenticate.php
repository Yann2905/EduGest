<?php

namespace App\Http\Middleware;

use Illuminate\Auth\Middleware\Authenticate as Middleware;
use Illuminate\Http\Request;

class Authenticate extends Middleware
{
    // Cette méthode définit où rediriger l'utilisateur
    // quand il n'est pas authentifié
    // Pour une API on retourne null car on ne redirige pas
    // on retourne juste une erreur JSON 401
    protected function redirectTo(Request $request): ?string
    {
        // Si la requête attend du JSON on ne redirige pas
        return $request->expectsJson() ? null : null;
    }
}