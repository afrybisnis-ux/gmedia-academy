<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\FounderController;
use App\Http\Controllers\BusinessController;

Route::post('/register',[AuthController::class,'register']);
Route::post('/login',[AuthController::class,'login']);

Route::get('/founders',[FounderController::class,'index']);
Route::get('/businesses',[BusinessController::class,'index']);
