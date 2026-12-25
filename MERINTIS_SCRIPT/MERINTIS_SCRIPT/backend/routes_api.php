<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\MemberController;
use App\Http\Controllers\BusinessController;
use App\Http\Controllers\OpportunityController;
use App\Http\Controllers\CollabRequestController;
use App\Http\Controllers\TrainingEventController;
use App\Http\Controllers\PartnershipController;
use App\Http\Controllers\AdminController;

/*
|--------------------------------------------------------------------------
| Public Endpoints — Komunitas Pengusaha & Pelatihan B2B MERINTIS
|--------------------------------------------------------------------------
*/
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Direktori publik (tanpa PII phone_whatsapp sebelum kolaborasi disetujui)
Route::get('/members', [MemberController::class, 'index']);
Route::get('/businesses', [BusinessController::class, 'index']);
Route::get('/events', [TrainingEventController::class, 'index']);
Route::post('/partnerships', [PartnershipController::class, 'store']);

/*
|--------------------------------------------------------------------------
| Authenticated Member Endpoints (Laravel Sanctum Bearer Token)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);

    // Profil Pengusaha & Kelola Usaha
    Route::get('/me/profile', [MemberController::class, 'showOwn']);
    Route::put('/me/profile', [MemberController::class, 'updateOwn']);
    Route::get('/me/businesses', [BusinessController::class, 'ownIndex']);
    Route::post('/me/businesses', [BusinessController::class, 'store']);
    Route::patch('/me/businesses/{id}', [BusinessController::class, 'update']);

    // Papan Kebutuhan & Penawaran B2B
    Route::get('/opportunities', [OpportunityController::class, 'index']);
    Route::post('/opportunities', [OpportunityController::class, 'store']);
    Route::patch('/opportunities/{id}', [OpportunityController::class, 'update']);

    // Matchmaking Pengusaha B2B (kontak WhatsApp terbuka hanya jika accepted)
    Route::get('/collab-requests', [CollabRequestController::class, 'index']);
    Route::post('/collab-requests', [CollabRequestController::class, 'store']);
    Route::patch('/collab-requests/{id}/accept', [CollabRequestController::class, 'accept']);
    Route::patch('/collab-requests/{id}/decline', [CollabRequestController::class, 'decline']);

    // Pelatihan & Business Matching RSVP
    Route::post('/events/{id}/rsvp', [TrainingEventController::class, 'rsvp']);
    Route::delete('/events/{id}/rsvp', [TrainingEventController::class, 'cancelRsvp']);
    Route::post('/events/{id}/checkin', [TrainingEventController::class, 'checkin']);
});

/*
|--------------------------------------------------------------------------
| Admin Endpoints — Moderasi, Kurasi Usaha, Pelatihan & Kemitraan
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum', 'role:admin,super_admin'])->prefix('admin')->group(function () {
    Route::get('/verifications', [AdminController::class, 'verifications']);
    Route::patch('/verifications/{id}', [AdminController::class, 'reviewVerification']);
    Route::get('/partnerships', [PartnershipController::class, 'index']);
    Route::patch('/partnerships/{id}', [PartnershipController::class, 'review']);
    Route::post('/events', [TrainingEventController::class, 'store']);
    Route::patch('/events/{id}', [TrainingEventController::class, 'update']);
});

/*
|--------------------------------------------------------------------------
| Super Admin Endpoints — Kontrol Akun & Hak Akses
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum', 'role:super_admin'])->prefix('admin')->group(function () {
    Route::get('/users', [AdminController::class, 'users']);
    Route::patch('/users/{id}/role', [AdminController::class, 'updateUserRole']);
    Route::patch('/users/{id}/status', [AdminController::class, 'updateUserStatus']);
});
