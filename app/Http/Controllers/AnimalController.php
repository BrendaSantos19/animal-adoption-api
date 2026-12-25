<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use Illuminate\Http\Request;
use App\Http\Responses\ApiResponse;
use App\Http\Resources\AnimalResource;

class AnimalController extends Controller
{
    // PÚBLICO: consultar apenas os animais disponíveis
    public function index(Request $request)
    {
        return $this->listar($request, false);
    }

    // STAFF: consultar animais de todos os estados
    public function staffIndex(Request $request)
    {
        return $this->listar($request, true);
    }

    // Função partilhada para consultar e filtrar os animais
    private function listar(Request $request, bool $staff)
    {
        // 1. Iniciar a consulta
        $query = Animal::query();

        // 2. Aplicar as regras de visibilidade
        if (!$staff) {
            // O público apenas pode consultar animais disponíveis
            $query->where('status', 'available');

        } elseif ($request->filled('status')) {
            // O staff pode filtrar pelo estado do animal
            $request->validate([
                'status' => 'string|in:available,unavailable,adopted',
            ]);

            $query->where(
                'status',
                $request->input('status')
            );
        }

        // 3. Aplicar os filtros comuns
        foreach (['species', 'size', 'age'] as $campo) {
            if ($request->filled($campo)) {
                $query->where(
                    $campo,
                    $request->input($campo)
                );
            }
        }

        // 4. Ordenar e aplicar paginação
        $animals = $query
            ->orderBy('id')
            ->paginate(10);

        // 5. Devolver os animais e os metadados da paginação
        return ApiResponse::success(
            AnimalResource::collection($animals),
            [
                'total' => $animals->total(),
                'current_page' => $animals->currentPage(),
                'last_page' => $animals->lastPage(),
                'per_page' => $animals->perPage(),
            ]
        );
    }

    // PÚBLICO: consultar detalhes de um animal disponível
    public function show($id)
    {
        return $this->detalhe(
            Animal::where('status', 'available')
                ->find($id)
        );
    }

    // STAFF: consultar detalhes independentemente do estado
    public function staffShow($id)
    {
        return $this->detalhe(
            Animal::find($id)
        );
    }

    // Preparar a resposta dos detalhes do animal
    private function detalhe(?Animal $animal)
    {
        if (!$animal) {
            return ApiResponse::error([
                'error' => 'Animal não encontrado',
            ], 404);
        }

        return ApiResponse::success($animal);
    }

    // STAFF: criar um animal
    public function store(Request $request)
    {
        $data = $request->validate([
            'species' => 'required|string',
            'breed' => 'nullable|string',
            'age' => 'required|integer',
            'size' => 'required|in:small,medium,large',
            'status' => 'required|in:available,unavailable,adopted',
        ]);

        $animal = Animal::create($data);

        return ApiResponse::success($animal, null, 201);
    }

    // STAFF: atualizar os dados de um animal
    public function update(Request $request, $id)
    {
        $animal = Animal::find($id);

        if (!$animal) {
            return ApiResponse::error([
                'error' => 'Animal não encontrado',
            ], 404);
        }

        $data = $request->validate([
            'species' => 'sometimes|string',
            'breed' => 'sometimes|string|nullable',
            'age' => 'sometimes|integer',
            'size' => 'sometimes|in:small,medium,large',
            'status' => 'sometimes|in:available,unavailable,adopted',
        ]);

        $animal->update($data);

        return ApiResponse::success($animal);
    }

    // STAFF: eliminar um animal
    public function destroy($id)
    {
        $animal = Animal::find($id);

        if (!$animal) {
            return ApiResponse::error([
                'error' => 'Animal não encontrado',
            ], 404);
        }

        $animal->delete();

        return ApiResponse::success([
            'message' => 'Animal removido',
        ], null, 200);
    }
}