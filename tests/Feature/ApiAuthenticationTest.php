<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApiAuthenticationTest extends TestCase
{
    use RefreshDatabase;

    // TESTE 1
    // Os pedidos HTML sem autenticação devem receber
    // uma resposta JSON com HTTP 401, sem redirecionamento.
    public function test_pedidos_html_sem_sessao_recebem_401_em_json(): void
    {
        $rotas = [
            '/api/staff/animals',
            '/api/staff/animals/1',
            '/api/me',
            '/api/my-applications',
        ];

        foreach ($rotas as $url) {

            $this->get($url, [
                'Accept' => 'text/html',
            ])
                ->assertUnauthorized()
                ->assertHeader('Content-Type', 'application/json')
                ->assertJsonStructure([
                    'message',
                ]);
        }
    }

    // TESTE 2
    // Os pedidos JSON sem autenticação devem continuar
    // a receber HTTP 401 nas rotas administrativas.
    public function test_pedidos_json_sem_sessao_continuam_a_receber_401(): void
    {
        $rotas = [
            '/api/staff/animals',
            '/api/staff/animals/1',
        ];

        foreach ($rotas as $url) {

            $this->getJson($url)
                ->assertUnauthorized()
                ->assertJsonStructure([
                    'message',
                ]);
        }
    }
}