<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\Animal;
use App\Models\Adopter;
use Illuminate\Http\Request;
use App\Http\Responses\ApiResponse;
use Illuminate\Support\Facades\DB;
use App\Http\Resources\ApplicationResource;

class ApplicationController extends Controller
{
    // ADOTANTE: criar candidatura
    public function store(Request $request)
    {
        // 1. Validar o identificador do animal
        $data = $request->validate([
            'animal_id' => [
                'required',
                'integer',
                'exists:animals,id',
            ],
        ]);

        // 2. Obter o adotante autenticado
        $adopter = $request->user('adopter');

        if (!$adopter instanceof Adopter) {
            return ApiResponse::error([
                'code' => 'UNAUTHORIZED',
                'message' => 'Precisas de iniciar sessão como adotante.',
            ], 401);
        }

        $adopterId = $adopter->getAuthIdentifier();

        $animalId = (int) $data['animal_id'];

        // 3. Executar as verificações e a criação numa transação
        return DB::transaction(function () use ($adopterId, $animalId) {

            // Recuperar os dados atuais do adotante
            $adopter = Adopter::query()
                ->lockForUpdate()
                ->findOrFail($adopterId);

            // Verificar o estado da pré-avaliação
            $quizStatus = $adopter->quizStatus();

            // Impedir candidaturas sem pré-avaliação válida
            if ($quizStatus !== 'valid') {

                $error = match ($quizStatus) {

                    'not_completed' => [
                        'code' => 'QUIZ_NOT_COMPLETED',
                        'message' => 'Precisas de realizar a pré-avaliação antes de te candidatares.',
                    ],

                    'failed' => [
                        'code' => 'QUIZ_FAILED',
                        'message' => 'Não obtiveste aprovação na pré-avaliação.',
                    ],

                    'expired' => [
                        'code' => 'QUIZ_EXPIRED',
                        'message' => 'A tua pré-avaliação expirou. Realiza novamente o quiz.',
                    ],

                    default => [
                        'code' => 'QUIZ_INVALID',
                        'message' => 'Não tens uma pré-avaliação válida.',
                    ],
                };

                return ApiResponse::error($error, 422);
            }

            // Procurar o animal selecionado
            $animal = Animal::find($animalId);

            // Verificar se o animal ainda existe
            if (!$animal) {
                return ApiResponse::error([
                    'code' => 'ANIMAL_NOT_FOUND',
                    'message' => 'O animal selecionado não foi encontrado.',
                ], 404);
            }

            // 4. Impedir candidaturas a animais já adotados
            if ($animal->status === 'adopted') {
                return ApiResponse::error([
                    'code' => 'ANIMAL_ADOPTED',
                    'message' => 'Este animal já foi adotado.',
                ], 422);
            }

            // 5. Impedir candidaturas a animais indisponíveis
            if ($animal->status !== 'available') {
                return ApiResponse::error([
                    'code' => 'ANIMAL_UNAVAILABLE',
                    'message' => 'Este animal está indisponível para adoção.',
                ], 422);
            }

            // 6. Verificar se já existe uma candidatura ativa
            // deste adotante para o mesmo animal
            $duplicateApplication = Application::active()
                ->where('adopter_id', $adopterId)
                ->where('animal_id', $animalId)
                ->exists();

            if ($duplicateApplication) {
                return ApiResponse::error([
                    'code' => 'DUPLICATE_APPLICATION',
                    'message' => 'Já tens uma candidatura ativa para este animal.',
                ], 409);
            }

            // 7. Contar as candidaturas ativas do adotante
            $activeApplicationsCount = Application::active()
                ->where('adopter_id', $adopterId)
                ->count();

            // 8. Impedir mais de três candidaturas ativas
            if ($activeApplicationsCount >= 3) {
                return ApiResponse::error([
                    'code' => 'APPLICATION_LIMIT_REACHED',
                    'message' => 'Limite de 3 candidaturas ativas atingido.',
                ], 422);
            }

            // 9. Criar a candidatura
            $application = Application::create([
                'animal_id' => $animalId,
                'adopter_id' => $adopterId,
                'status' => 'submitted',
            ]);

            // 10. Devolver a candidatura criada
            return ApiResponse::success(
                $application,
                null,
                201
            );

        }, 3);
    }
    // ADOTANTE: listar as suas candidaturas
    public function myApplications(Request $request)
    {
        // 1. Obter o identificador do adotante autenticado
        $adopterId = $request->user('adopter')->getAuthIdentifier();

        // 2. Consultar apenas as candidaturas deste adotante
        // e carregar os dados do animal associado
        $apps = Application::where('adopter_id', $adopterId)
            ->with('animal:id,breed,species,age,size,status')
            ->get();

        // 3. Devolver as candidaturas com os dados dos animais
        return ApiResponse::success($apps);
    }

    // STAFF: listar todas as candidaturas
    public function index(Request $request)
    {
        // 1. Iniciamos a query base
        $query = Application::query();

        // 2. Filtro por status (ex: /api/applications?status=submitted)
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // 3. Filtro por animal (ex: /api/applications?animal_id=5)
        if ($request->has('animal_id')) {
            $query->where('animal_id', $request->animal_id);
        }

        // 4. Eager Loading (importante para evitar N+1 queries)
        $query->with(['animal', 'adopter']);

        // 5. Paginação aplicada sobre a query já filtrada
        $applications = $query->paginate(10);

        // 6. Transformação com Resource
        $data = ApplicationResource::collection($applications);

        // 7. Objeto META
        $meta = [
            'total'        => $applications->total(),
            'current_page' => $applications->currentPage(),
            'last_page'    => $applications->lastPage(),
            'per_page'     => $applications->perPage(),
        ];

        return ApiResponse::success($data, $meta);
    }

    // STAFF: atualizar status
    public function updateStatus(Request $request, $id)
    {
        $application = Application::find($id);

        if (!$application) {
            return ApiResponse::error(['error' => 'Candidatura não encontrada'], 404);
        }

        $data = $request->validate([
            'status' => 'required|in:under-review,approved,rejected',
            'rejection_reason' => 'nullable|string'
        ]);

        // Regra: Rejeição obriga a motivo
        if ($data['status'] === 'rejected' && empty($data['rejection_reason'])) {
            return ApiResponse::error(['error' => 'Motivo da rejeição é obrigatório'], 422);
        }

        // Transação Atómica
        return DB::transaction(function () use ($application, $data) {
            
            // 1. Atualizar candidatura
            $application->update($data);

            // 2. Se for aprovada, marcar animal como adotado
            if ($data['status'] === 'approved') {
                $animal = $application->animal;
                $animal->update(['status' => 'adopted']);
            }

            return ApiResponse::success($application);
        });
    }
}
