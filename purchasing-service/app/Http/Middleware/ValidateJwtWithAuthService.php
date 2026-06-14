<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Symfony\Component\HttpFoundation\Response;

class ValidateJwtWithAuthService
{
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->bearerToken();

        if (!$token) {
            return response()->json(['message' => 'Token tidak ditemukan'], 401);
        }

        try {
            $response = Http::withToken($token)->get('http://auth-service:8000/api/auth/me');

            if ($response->failed()) {
                return response()->json(['message' => 'Token tidak valid atau kedaluwarsa'], 401);
            }

            $userData = $response->json();
            $request->merge(['auth_user' => $userData]);

            return $next($request);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Gagal terhubung ke Auth Service'], 500);
        }
    }
}