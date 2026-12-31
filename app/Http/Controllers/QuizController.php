<?php

namespace App\Http\Controllers;

use App\Http\Responses\ApiResponse;
use App\Models\Adopter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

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

        // 5. Verificar a autorização e guardar o resultado
        // dentro de uma transação
        return DB::transaction(function () use ($adopter, $data) {

            // Recuperar os dados atuais do adotante
            $adopter = Adopter::query()
                ->lockForUpdate()
                ->findOrFail($adopter->getKey());

            // 6. Impedir uma nova tentativa quando não é permitida
            if (!$adopter->canTakeQuiz()) {

                // O adotante já possui uma aprovação válida
                if ($adopter->hasValidQuiz()) {
                    return ApiResponse::error([
                        'code' => 'QUIZ_ALREADY_VALID',

                        'message' =>
                            'Já tens uma pré-avaliação válida.',

                        'quiz' => $adopter->quizData(),
                    ], 409);
                }

                // Ainda não decorreram 30 dias desde a reprovação
                return ApiResponse::error([
                    'code' => 'QUIZ_RETRY_BLOCKED',

                    'message' =>
                        'Ainda não terminou o período de espera '
                        . 'de 30 dias após a reprovação.',

                    'quiz' => $adopter->quizData(),
                ], 409);
            }

            // 7. Calcular a pontuação no servidor
            $score = array_sum($data['answers']);

            // 8. Verificar se atingiu a pontuação mínima
            $approved = $score >= Adopter::QUIZ_MIN_SCORE;

            // 9. Registar o momento da realização do quiz
            $completedAt = now();

            // 10. Definir a validade apenas em caso de aprovação
            $validUntil = $approved
                ? $completedAt->copy()
                    ->addDays(Adopter::QUIZ_VALIDITY_DAYS)
                : null;

            // 11. Guardar o resultado na conta do adotante
            $adopter->quiz_score = $score;
            $adopter->quiz_completed_at = $completedAt;
            $adopter->quiz_valid_until = $validUntil;

            $adopter->save();

            // 12. Devolver o resultado da pré-avaliação
            return ApiResponse::success(
                $adopter->quizData()
            );
        });
    }
}