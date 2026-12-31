<?php

namespace App\Http\Controllers;

use App\Http\Responses\ApiResponse;
use App\Models\Adopter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class QuizController extends Controller
{
    /**
     * Receber as respostas da pré-avaliação,
     * calcular a pontuação e guardar o resultado.
     */
    public function store(Request $request): JsonResponse
    {
        // 1. Identificar o adotante autenticado
        $adopter = $request->user('adopter');

        if (!$adopter instanceof Adopter) {
            return ApiResponse::error([
                'code' => 'UNAUTHORIZED',
                'message' => 'Precisas de iniciar sessão como adotante.',
            ], 401);
        }

        // 2. Validar as cinco respostas recebidas
        $validator = Validator::make(
            $request->all(),
            [
                'answers' => [
                    'required',
                    'array',
                    'list',
                    'size:' . Adopter::QUIZ_TOTAL_QUESTIONS,
                ],

                'answers.*' => [
                    'required',
                    'integer:strict',
                    'in:0,1',
                ],
            ],
            [
                'answers.required' =>
                    'É necessário responder às perguntas do quiz.',

                'answers.array' =>
                    'O formato das respostas é inválido.',

                'answers.list' =>
                    'As respostas devem formar uma lista.',

                'answers.size' =>
                    'Responde às cinco perguntas antes de continuar.',

                'answers.*.required' =>
                    'Todas as perguntas são obrigatórias.',

                'answers.*.integer' =>
                    'As respostas devem ser números inteiros.',

                'answers.*.in' =>
                    'Cada resposta deve ter o valor 0 ou 1.',
            ]
        );

        // 3. Impedir a gravação de respostas inválidas
        if ($validator->fails()) {
            return ApiResponse::error([
                'code' => 'INVALID_QUIZ_ANSWERS',
                'message' => $validator->errors()->first(),
                'details' => $validator->errors()->toArray(),
            ], 422);
        }

        // 4. Obter apenas as respostas validadas
        $data = $validator->validated();

        // 5. Calcular a pontuação no servidor
        $score = array_sum($data['answers']);

        // 6. Verificar se atingiu a pontuação mínima
        $approved = $score >= Adopter::QUIZ_MIN_SCORE;

        // 7. Registar o momento da realização do quiz
        $completedAt = now();

        // 8. Definir a validade apenas em caso de aprovação
        $validUntil = $approved
            ? $completedAt->copy()->addDays(Adopter::QUIZ_VALIDITY_DAYS)
            : null;

        // 9. Guardar o resultado na conta do adotante
        $adopter->quiz_score = $score;
        $adopter->quiz_completed_at = $completedAt;
        $adopter->quiz_valid_until = $validUntil;

        $adopter->save();

        // 10. Devolver o resultado da pré-avaliação
        return ApiResponse::success(
            $adopter->quizData()
        );
    }
}