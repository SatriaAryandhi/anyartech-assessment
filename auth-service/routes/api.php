<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;

    Route::post('auth/login', [AuthController::class, 'login']);

    Route::post('auth/refresh', [AuthController::class, 'refresh']);

    Route::middleware('auth:api')->group(function () {

        Route::post('auth/logout', [AuthController::class, 'logout']);

        Route::get('auth/me', [AuthController::class, 'me']);

        Route::get('auth/users', [AuthController::class, 'index']);
        Route::get('auth/users/{id}', [AuthController::class, 'show']);
        Route::post('auth/users', [AuthController::class, 'store']);
        Route::put('auth/users/{id}', [AuthController::class, 'update']);
        Route::delete('auth/users/{id}', [AuthController::class, 'destroy']);
    });