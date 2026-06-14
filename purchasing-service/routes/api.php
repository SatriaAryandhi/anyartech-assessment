<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\VendorController;
use App\Http\Controllers\ItemController;
use App\Http\Controllers\PurchaseOrderController;

Route::middleware('auth.jwt')->group(function () {
    Route::apiResource('vendors', VendorController::class);
    Route::apiResource('items', ItemController::class);
    
    Route::get('vendors/{id}/purchase-history', [VendorController::class, 'purchaseHistory']);
    Route::get('purchase-orders', [PurchaseOrderController::class, 'index']);
    Route::post('purchase-orders', [PurchaseOrderController::class, 'store']);
    Route::get('purchase-orders/{id}', [PurchaseOrderController::class, 'show']);
    Route::put('purchase-orders/{id}/items', [PurchaseOrderController::class, 'updateItems']);
    Route::patch('purchase-orders/{id}/submit', [PurchaseOrderController::class, 'submit']);
    Route::patch('purchase-orders/{id}/approve', [PurchaseOrderController::class, 'approve']);
    Route::patch('purchase-orders/{id}/reject', [PurchaseOrderController::class, 'reject']);
    Route::patch('purchase-orders/{id}/receive', [PurchaseOrderController::class, 'receive']);
    Route::patch('purchase-orders/{id}/cancel', [PurchaseOrderController::class, 'cancel']);
});