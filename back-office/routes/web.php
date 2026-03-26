<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

use App\Http\Controllers\Api\Agence\AgenceFactureController;

Route::get('/factures/download/{facture_id}/{token}', [AgenceFactureController::class, 'download_factureclient'])
    ->name('factures.download');