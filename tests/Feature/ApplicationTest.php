<?php

namespace Tests\Feature;

use App\Models\Adopter;
use App\Models\Animal;
use App\Models\Application;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApplicationTest extends TestCase
{
    // Garante o isolamento dos dados entre os testes
    use RefreshDatabase;

    // Criar um adotante fictício com pré-avaliação válida
    // e simular a autenticação
    private function entrar(string $email = 'ana@example.com'): void
    {
        $user = Adopter::create([
            'name' => 'Teste',
            'email' => $email,
            'password' => bcrypt('teste-local'),
        ]);

        // Simular uma aprovação no quiz
        $user->quiz_score = Adopter::QUIZ_TOTAL_QUESTIONS;

        $user->quiz_completed_at = now();

        $user->quiz_valid_until = now()
            ->addDays(Adopter::QUIZ_VALIDITY_DAYS);

        $user->save();

        $this->actingAs($user, 'adopter');
    }

    // Criar um animal fictício para os testes
    private function animal(string $status = 'available'): int
    {
        return Animal::create([
            'species' => 'dog',
            'breed' => 'Beagle',
            'age' => 2,
            'size' => 'medium',
            'status' => $status,
        ])->getKey();
    }

    // TESTE 1
    // Um visitante sem autenticação não pode criar candidaturas
    public function test_visitante_nao_pode_candidatar_se(): void
    {
        $this->postJson('/api/applications', [
            'animal_id' => $this->animal(),
        ])->assertUnauthorized();

        $this->assertDatabaseCount('applications', 0);
    }

    // TESTE 2
    // Impedir uma candidatura duplicada e permitir outro animal
    public function test_bloqueia_duplicada_e_aceita_outro_animal(): void
    {
        $this->entrar();

        $dados = [
            'animal_id' => $this->animal(),
        ];

        // Primeira candidatura válida
        $this->postJson('/api/applications', $dados)
            ->assertCreated()
            ->assertJsonPath('data.status', 'submitted');

        // Segunda candidatura ao mesmo animal
        $this->postJson('/api/applications', $dados)
            ->assertConflict()
            ->assertJsonPath(
                'errors.code',
                'DUPLICATE_APPLICATION'
            );

        // Confirmar que apenas uma candidatura foi criada
        $this->assertDatabaseCount('applications', 1);

        // Candidatura a outro animal disponível
        $this->postJson('/api/applications', [
            'animal_id' => $this->animal(),
        ])->assertCreated();

        // Confirmar que existem duas candidaturas
        $this->assertDatabaseCount('applications', 2);
    }

    // TESTE 3
    // Uma candidatura em análise impede duplicação.
    // Uma candidatura rejeitada permite uma nova tentativa.
    public function test_em_analise_bloqueia_mas_rejeitada_permite_repetir(): void
    {
        $this->entrar();

        $dados = [
            'animal_id' => $this->animal(),
        ];

        // Submeter a primeira candidatura
        $this->postJson('/api/applications', $dados)
            ->assertCreated();

        $anterior = Application::sole();

        // Simular uma candidatura em análise
        $anterior->update([
            'status' => 'under-review',
        ]);

        // Uma nova candidatura deve ser bloqueada
        $this->postJson('/api/applications', $dados)
            ->assertConflict();

        // Simular a rejeição da candidatura anterior
        $anterior->update([
            'status' => 'rejected',
        ]);

        // O adotante pode voltar a candidatar-se
        $this->postJson('/api/applications', $dados)
            ->assertCreated();

        // Existem dois registos, mas apenas um permanece ativo
        $this->assertDatabaseCount('applications', 2);

        $this->assertSame(
            1,
            Application::active()->count()
        );
    }

    // TESTE 4
    // Adotantes diferentes podem candidatar-se ao mesmo animal
    public function test_duas_contas_podem_escolher_o_mesmo_animal(): void
    {
        $dados = [
            'animal_id' => $this->animal(),
        ];

        // Primeiro adotante
        $this->entrar();

        $this->postJson('/api/applications', $dados)
            ->assertCreated();

        // Segundo adotante
        $this->entrar('bia@example.com');

        $segunda = $this->postJson(
            '/api/applications',
            $dados
        )->assertCreated();

        // O segundo adotante apenas pode consultar
        // a sua própria candidatura
        $this->getJson('/api/my-applications')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath(
                'data.0.id',
                $segunda->json('data.id')
            );

        // Existem duas candidaturas na base de dados
        $this->assertDatabaseCount('applications', 2);
    }

    // TESTE 5
    // Impedir mais de três candidaturas ativas por adotante
    public function test_limite_de_tres_ativas(): void
    {
        $this->entrar();

        // Criar três candidaturas para animais diferentes
        for ($i = 0; $i < 3; $i++) {
            $this->postJson('/api/applications', [
                'animal_id' => $this->animal(),
            ])->assertCreated();
        }

        // Tentar criar uma quarta candidatura
        $this->postJson('/api/applications', [
            'animal_id' => $this->animal(),
        ])
            ->assertUnprocessable()
            ->assertJsonPath(
                'errors.code',
                'APPLICATION_LIMIT_REACHED'
            );

        // O número de candidaturas deve permanecer igual a três
        $this->assertDatabaseCount('applications', 3);
    }

    // TESTE 6
    // Impedir candidaturas a animais indisponíveis ou adotados
    public function test_bloqueia_animais_indisponiveis_e_adotados(): void
    {
        $this->entrar();

        foreach (['unavailable', 'adopted'] as $estado) {
            $this->postJson('/api/applications', [
                'animal_id' => $this->animal($estado),
            ])
                ->assertUnprocessable()
                ->assertJsonPath(
                    'errors.code',
                    'ANIMAL_' . strtoupper($estado)
                );
        }

        // Nenhuma candidatura deve ter sido criada
        $this->assertDatabaseCount('applications', 0);
    }

        // TESTE 7
    // Confirmar que a candidatura inclui os dados do animal
    public function test_candidatura_inclui_dados_do_animal(): void
    {
        // Autenticar um adotante fictício
        $this->entrar();

        // Criar um animal disponível
        $id = $this->animal();

        // Submeter uma candidatura
        $this->postJson('/api/applications', [
            'animal_id' => $id,
        ])->assertCreated();

        // Consultar as candidaturas do adotante
        // e verificar os dados do animal associado
        $this->getJson('/api/my-applications')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.animal_id', $id)
            ->assertJsonPath('data.0.status', 'submitted')
            ->assertJsonPath('data.0.animal.id', $id)
            ->assertJsonPath('data.0.animal.breed', 'Beagle')
            ->assertJsonPath('data.0.animal.species', 'dog')
            ->assertJsonPath('data.0.animal.age', 2)
            ->assertJsonPath('data.0.animal.size', 'medium')
            ->assertJsonPath('data.0.animal.status', 'available');
    }

    // TESTE 8
    // Preservar a candidatura quando o animal é removido
    // através de soft delete
    public function test_preserva_candidatura_se_animal_for_removido(): void
    {
        // Autenticar um adotante fictício
        $this->entrar();

        // Criar um animal disponível
        $id = $this->animal();

        // Submeter uma candidatura
        $this->postJson('/api/applications', [
            'animal_id' => $id,
        ])->assertCreated();

        // Simular a remoção lógica do animal
        Animal::findOrFail($id)->delete();

        // A candidatura deve continuar no histórico
        // mesmo sem os dados atuais do animal
        $this->getJson('/api/my-applications')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.animal_id', $id)
            ->assertJsonStructure([
                'data' => [
                    ['animal'],
                ],
            ])
            ->assertJsonPath('data.0.animal', null);
    }
}

