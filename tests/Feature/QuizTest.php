<?php

namespace Tests\Feature;

use App\Models\Adopter;
use App\Models\Animal;
use App\Models\Staff;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class QuizTest extends TestCase
{
    // Garantir o isolamento dos dados entre os testes
    use RefreshDatabase;

    // Respostas com quatro pontos: aprovação
    private const PASSA = [1, 1, 1, 1, 0];

    // Respostas com três pontos: reprovação
    private const REPROVA = [1, 1, 1, 0, 0];

    /**
     * Criar uma conta fictícia de adotante
     * e simular a autenticação.
     */
    private function conta(): Adopter
    {
        $user = Adopter::create([
            'name' => 'Ana',
            'email' => 'ana@example.com',
            'password' => bcrypt('teste-local'),
        ]);

        $this->actingAs($user, 'adopter');

        return $user;
    }

    // TESTE 1
    // Apenas os adotantes autenticados podem realizar o quiz
    public function test_visitante_e_staff_nao_podem_submeter(): void
    {
        $dados = ['answers' => self::PASSA];

        // Um visitante não pode submeter o quiz
        $this->postJson('/api/quiz', $dados)
            ->assertUnauthorized();

        // Criar uma conta fictícia de staff
        $staff = Staff::create([
            'name' => 'Staff',
            'email' => 'staff@example.com',
            'password' => bcrypt('teste-local'),
        ]);

        // Gerar um token de autenticação do staff
        $token = $staff->createToken('teste')->plainTextToken;

        // O staff também não pode submeter o quiz
        $this->withToken($token)
            ->postJson('/api/quiz', $dados)
            ->assertUnauthorized();
    }

    // TESTE 2
    // Respostas inválidas não iniciam o período de espera
    public function test_respostas_invalidas_nao_iniciam_espera(): void
    {
        $user = $this->conta();

        // Diferentes exemplos de respostas inválidas
        $respostasInvalidas = [
            [1, 1],
            [1, 1, 1, 1, 2],
            [1, 1, 1, 1, '1'],
        ];

        foreach ($respostasInvalidas as $lista) {
            $this->postJson('/api/quiz', [
                'answers' => $lista,
            ])
                ->assertStatus(422)
                ->assertJsonPath(
                    'errors.code',
                    'INVALID_QUIZ_ANSWERS'
                );
        }

        // Confirmar que não foi guardada uma tentativa
        $this->assertNull(
            $user->fresh()->quiz_completed_at
        );

        // Recuperar os dados atuais do adotante
        $this->actingAs($user->fresh(), 'adopter');

        // Confirmar que ainda pode realizar o quiz
        $this->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath(
                'data.quiz.status',
                'not_completed'
            )
            ->assertJsonPath(
                'data.quiz.can_take_quiz',
                true
            );
    }

    // TESTE 3
    // A reprovação impede novas tentativas durante 30 dias
    public function test_reprovacao_bloqueia_ate_30_dias_sem_reiniciar_prazo(): void
    {
        $user = $this->conta();

        // Fixar a data e hora do início do teste
        $inicio = now()->startOfSecond();

        $this->travelTo($inicio);

        // Calcular o momento exato da próxima tentativa
        $limite = $inicio->copy()->addDays(30);

        // Submeter respostas insuficientes para aprovação
        // e tentar enviar uma pontuação manipulada
        $this->postJson('/api/quiz', [
            'answers' => self::REPROVA,
            'quiz_score' => 5,
            'approved' => true,
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'failed')
            ->assertJsonPath('data.score', 3)
            ->assertJsonPath(
                'data.retry_at',
                $limite->toISOString()
            );

        // Simular um segundo antes do fim da espera
        $this->travelTo(
            $limite->copy()->subSecond()
        );

        // A nova tentativa deve ser bloqueada
        $this->postJson('/api/quiz', [
            'answers' => self::PASSA,
        ])
            ->assertStatus(409)
            ->assertJsonPath(
                'errors.code',
                'QUIZ_RETRY_BLOCKED'
            )
            ->assertJsonPath(
                'errors.quiz.retry_at',
                $limite->toISOString()
            );

        // Confirmar que a tentativa bloqueada
        // não alterou a data original
        $this->assertTrue(
            $user->fresh()->quiz_completed_at->eq($inicio)
        );

        // Confirmar que a pontuação anterior foi preservada
        $this->assertSame(
            3,
            $user->fresh()->quiz_score
        );

        // Simular exatamente 30 dias após a reprovação
        $this->travelTo($limite);

        // Atualizar a conta autenticada
        $this->actingAs($user->fresh(), 'adopter');

        // Confirmar que pode voltar a realizar o quiz
        $this->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath(
                'data.quiz.status',
                'failed'
            )
            ->assertJsonPath(
                'data.quiz.can_take_quiz',
                true
            );

        // Submeter uma nova tentativa com aprovação
        $this->postJson('/api/quiz', [
            'answers' => self::PASSA,
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'valid');
    }

    // TESTE 4
    // Uma aprovação válida fica protegida durante 180 dias
    public function test_aprovacao_protegida_ate_expirar_aos_180_dias(): void
    {
        $user = $this->conta();

        // Fixar a data e hora do início do teste
        $inicio = now()->startOfSecond();

        $this->travelTo($inicio);

        // Calcular a data de expiração da aprovação
        $fim = $inicio->copy()->addDays(180);

        // Realizar o quiz com aprovação
        $this->postJson('/api/quiz', [
            'answers' => self::PASSA,
        ])
            ->assertOk()
            ->assertJsonPath('data.score', 4)
            ->assertJsonPath(
                'data.valid_until',
                $fim->toISOString()
            );

        // Simular um segundo antes da expiração
        $this->travelTo(
            $fim->copy()->subSecond()
        );

        // Impedir a repetição durante a aprovação válida
        $this->postJson('/api/quiz', [
            'answers' => self::REPROVA,
        ])
            ->assertStatus(409)
            ->assertJsonPath(
                'errors.code',
                'QUIZ_ALREADY_VALID'
            );

        // Confirmar a preservação da pontuação
        $this->assertSame(
            4,
            $user->fresh()->quiz_score
        );

        // Confirmar a preservação da validade
        $this->assertTrue(
            $user->fresh()->quiz_valid_until->eq($fim)
        );

        // Simular o momento exato da expiração
        $this->travelTo($fim);

        // Atualizar a conta autenticada
        $this->actingAs($user->fresh(), 'adopter');

        // Confirmar que a aptidão expirou
        $this->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath(
                'data.quiz.status',
                'expired'
            )
            ->assertJsonPath(
                'data.quiz.can_take_quiz',
                true
            );

        // Permitir a renovação da aprovação
        $this->postJson('/api/quiz', [
            'answers' => self::PASSA,
        ])
            ->assertOk()
            ->assertJsonPath('data.approved', true);
    }

    // TESTE 5
    // As candidaturas exigem uma pré-avaliação válida
    public function test_candidatura_exige_aptidao_valida(): void
    {
        $this->conta();

        // Criar um animal disponível para adoção
        $animal = Animal::create([
            'species' => 'dog',
            'breed' => 'Beagle',
            'age' => 2,
            'size' => 'medium',
            'status' => 'available',
        ]);

        $pedido = [
            'animal_id' => $animal->getKey(),
        ];

        // Impedir candidatura sem realizar o quiz
        $this->postJson('/api/applications', $pedido)
            ->assertStatus(422)
            ->assertJsonPath(
                'errors.code',
                'QUIZ_NOT_COMPLETED'
            );

        // Realizar o quiz com reprovação
        $this->postJson('/api/quiz', [
            'answers' => self::REPROVA,
        ])->assertOk();

        // Impedir candidatura após reprovação
        $this->postJson('/api/applications', $pedido)
            ->assertStatus(422)
            ->assertJsonPath(
                'errors.code',
                'QUIZ_FAILED'
            );

        // Avançar os 30 dias de espera
        $this->travel(30)->days();

        // Realizar o quiz com aprovação
        $this->postJson('/api/quiz', [
            'answers' => self::PASSA,
        ])->assertOk();

        // Avançar os 180 dias de validade
        $this->travel(180)->days();

        // Impedir candidatura com aprovação expirada
        $this->postJson('/api/applications', $pedido)
            ->assertStatus(422)
            ->assertJsonPath(
                'errors.code',
                'QUIZ_EXPIRED'
            );

        // Confirmar que nenhuma candidatura foi criada
        $this->assertDatabaseCount('applications', 0);
    }
}