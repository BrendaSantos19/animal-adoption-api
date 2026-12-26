<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))

    // Configuração das rotas da aplicação
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )

    // Configuração dos middlewares
    ->withMiddleware(function (Middleware $middleware): void {

        // Impede o redirecionamento para a página de login
        // quando o pedido pertence à API.
        $middleware->redirectGuestsTo(
            fn (Request $request) => $request->is('api/*')
                ? null
                : route('login')
        );

        // Middlewares de autorização dos diferentes utilizadores
        $middleware->alias([
            'is_staff' => \App\Http\Middleware\IsStaff::class,
            'is_adopter' => \App\Http\Middleware\IsAdopter::class,
        ]);
    })

    // Configuração do tratamento de exceções
    ->withExceptions(function (Exceptions $exceptions): void {

        // Garante que os erros das rotas da API
        // são devolvidos em formato JSON.
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request, \Throwable $e): bool =>
                $request->is('api/*') || $request->expectsJson()
        );
    })

    ->create();