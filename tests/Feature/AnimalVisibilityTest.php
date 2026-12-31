<?php

namespace Tests\Feature;

use App\Models\Adopter;
use App\Models\Animal;
use App\Models\Staff;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AnimalVisibilityTest extends TestCase
{
    use RefreshDatabase;

    // Criar um animal fictício com o estado pretendido
    private function animal(string $status): Animal
    {
        return Animal::create([
            'species' => 'dog',
            'breed' => 'Beagle',
            'age' => 2,
            'size' => 'medium',
            'status' => $status,
        ]);
    }

    // Dados fictícios para criar contas de teste
    private function dados(): array
    {
        return [
            'name' => 'Teste',
            'email' => 'teste@example.com',
            'password' => bcrypt('teste'),
        ];
    }

    // TESTE 1
    // O público apenas pode consultar animais disponíveis
    public function test_publico_so_ve_disponiveis(): void
    {
        // Criar um animal disponível
        $id = $this->animal('available')->getKey();

        // Criar animais com estados restritos
        foreach (['unavailable', 'adopted'] as $estado) {
            $outro = $this->animal($estado)->getKey();

            // O acesso direto aos detalhes deve ser impedido
            $this->getJson("/api/animals/$outro")
                ->assertNotFound();
        }

        // O filtro administrativo não pode alterar
        // a visibilidade dos animais na consulta pública
        $this->getJson(
            '/api/animals?status=adopted&species=dog&age=2&size=medium'
        )
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $id)
            ->assertJsonPath('meta.total', 1);

        // Os detalhes do animal disponível são acessíveis
        $this->getJson("/api/animals/$id")
            ->assertOk();

        // O filtro de espécie continua funcional
        $this->getJson('/api/animals?species=cat')
            ->assertJsonCount(0, 'data');
    }

    // TESTE 2
    // Visitantes sem autenticação não podem aceder ao staff
    public function test_visitante_sem_acesso_ao_staff(): void
    {
        $this->getJson('/api/staff/animals')
            ->assertUnauthorized();

        $this->getJson('/api/staff/animals/1')
            ->assertUnauthorized();
    }

    // TESTE 3
    // Um adotante autenticado não pode utilizar as rotas do staff
    public function test_adotante_sem_acesso_ao_staff(): void
    {
        // Criar um adotante e gerar um token Sanctum
        $token = Adopter::create($this->dados())
            ->createToken('teste')
            ->plainTextToken;

        $this->withToken($token);

        $this->getJson('/api/staff/animals')
            ->assertUnauthorized();

        $this->getJson('/api/staff/animals/1')
            ->assertUnauthorized();
    }

    // TESTE 4
    // O staff pode consultar e filtrar animais de todos os estados
    public function test_staff_consulta_e_filtra_todos_os_estados(): void
    {
        // Criar um funcionário e gerar um token Sanctum
        $token = Staff::create($this->dados())
            ->createToken('teste')
            ->plainTextToken;

        $this->withToken($token);

        // Criar animais com os três estados possíveis
        foreach (
            ['available', 'unavailable', 'adopted'] as $estado
        ) {
            $id = $this->animal($estado)->getKey();

            // Confirmar o acesso administrativo aos detalhes
            $this->getJson("/api/staff/animals/$id")
                ->assertOk()
                ->assertJsonPath('data.status', $estado);
        }

        // Confirmar que os três animais são apresentados
        $this->getJson('/api/staff/animals')
            ->assertOk()
            ->assertJsonCount(3, 'data');

        // Filtrar apenas animais adotados
        $this->getJson('/api/staff/animals?status=adopted')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.status', 'adopted');

        // Impedir a utilização de um estado inválido
        $this->getJson('/api/staff/animals?status=outro')
            ->assertUnprocessable();
    }

    // TESTE 5
    // A paginação pública contabiliza apenas animais disponíveis
    public function test_paginacao_conta_apenas_disponiveis(): void
    {
        // Criar um animal adotado
        $this->animal('adopted');

        // Criar onze animais disponíveis
        for ($i = 0; $i < 11; $i++) {
            $this->animal('available');
        }

        // A segunda página deverá conter apenas um animal
        $this->getJson('/api/animals?page=2')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('meta.total', 11)
            ->assertJsonPath('meta.last_page', 2);
    }

    // TESTE 6
    // Um animal adotado mantém-se no histórico das candidaturas
    public function test_animal_adotado_permanece_no_historico(): void
    {
        // Criar um adotante com pré-avaliação válida
        $adopter = Adopter::create($this->dados());

        $adopter->quiz_score = Adopter::QUIZ_TOTAL_QUESTIONS;

        $adopter->quiz_completed_at = now();

        $adopter->quiz_valid_until = now()
            ->addDays(Adopter::QUIZ_VALIDITY_DAYS);

        $adopter->save();

        // Autenticar o adotante
        $this->actingAs($adopter, 'adopter');

        // Criar um animal disponível
        $animal = $this->animal('available');

        $id = $animal->getKey();

        // Submeter uma candidatura
        $this->postJson('/api/applications', [
            'animal_id' => $id,
        ])->assertCreated();

        // Simular a adoção do animal
        $animal->update([
            'status' => 'adopted',
        ]);

        // O animal deixa de estar acessível publicamente
        $this->getJson("/api/animals/$id")
            ->assertNotFound();

        // A candidatura permanece no histórico do adotante
        $this->getJson('/api/my-applications')
            ->assertOk()
            ->assertJsonPath('data.0.animal.id', $id)
            ->assertJsonPath('data.0.animal.status', 'adopted');
    }
}