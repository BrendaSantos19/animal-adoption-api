<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AnimalController;
use App\Http\Controllers\ApplicationController;
use App\Http\Controllers\StaffController;
use App\Http\Controllers\AnimalApplicationController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\QuizController;

// 1. ROTAS PÚBLICAS

// Autenticação e registo
Route::post('/register', [
    AuthController::class,
    'register'
]);

Route::post('/login', [
    AuthController::class,
    'login'
]);

// Consulta pública dos animais disponíveis
Route::get('/animals', [
    AnimalController::class,
    'index'
]);

Route::get('/animals/{id}', [
    AnimalController::class,
    'show'
]);


// 2. ROTAS COMUNS A ADOTANTES E FUNCIONÁRIOS

Route::middleware([
    'auth:adopter,staff',
    'throttle:600,1'
])->group(function () {

    // Consultar perfil
    Route::get('/me', [
        AuthController::class,
        'me'
    ]);

    // Terminar sessão
    Route::post('/logout', [
        AuthController::class,
        'logout'
    ]);

    // Renovar token
    Route::post('/refresh', [
        AuthController::class,
        'refresh'
    ]);

    // Atualizar perfil
    Route::patch('/me', [
        AuthController::class,
        'updateProfile'
    ]);

});


// 3. ROTAS EXCLUSIVAS DE ADOTANTES

Route::middleware([
    'auth:adopter',
    'throttle:600,1'
])->group(function () {

    // Submeter o quiz de pré-avaliação
    Route::post('/quiz', [
        QuizController::class,
        'store'
    ]);

    // Criar candidatura
    Route::post('/applications', [
        ApplicationController::class,
        'store'
    ]);

    // Consultar as próprias candidaturas
    Route::get('/my-applications', [
        ApplicationController::class,
        'myApplications'
    ]);

});


// 4. ROTAS EXCLUSIVAS DE FUNCIONÁRIOS

Route::middleware([
    'auth:staff',
    'throttle:600,1'
])->group(function () {

    // Consultar animais de todos os estados
    Route::get('/staff/animals', [
        AnimalController::class,
        'staffIndex'
    ])->middleware('is_staff');

    // Consultar detalhes de qualquer animal
    Route::get('/staff/animals/{id}', [
        AnimalController::class,
        'staffShow'
    ])->middleware('is_staff')->whereNumber('id');

    // Registar funcionário
    Route::post('/register-staff', [
        StaffController::class,
        'store'
    ]);

    // Criar animal
    Route::post('/animals', [
        AnimalController::class,
        'store'
    ]);

    // Atualizar animal
    Route::patch('/animals/{id}', [
        AnimalController::class,
        'update'
    ]);

    // Eliminar animal
    Route::delete('/animals/{id}', [
        AnimalController::class,
        'destroy'
    ]);

    // Consultar candidaturas
    Route::get('/applications', [
        ApplicationController::class,
        'index'
    ]);

    // Alterar estado de uma candidatura
    Route::patch('/applications/{id}/status', [
        ApplicationController::class,
        'updateStatus'
    ]);

    // Consultar candidaturas de um animal
    Route::get('/animals/{id}/applications', [
        AnimalApplicationController::class,
        'index'
    ]);

    // Consultar relatórios de adoção
    Route::get('/reports/adoptions', [
        ReportController::class,
        'adoptions'
    ]);

});