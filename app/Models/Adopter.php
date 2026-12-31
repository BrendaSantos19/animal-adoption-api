<?php

namespace App\Models;

use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class Adopter extends Authenticatable
{
    use HasApiTokens, SoftDeletes;

    // Pontuação mínima necessária para aprovação
    public const QUIZ_MIN_SCORE = 4;

    // Número total de perguntas do quiz
    public const QUIZ_TOTAL_QUESTIONS = 5;

    // Validade da pré-avaliação em dias
    public const QUIZ_VALIDITY_DAYS = 180;

    // Período de espera após reprovação no quiz
    public const QUIZ_RETRY_DAYS = 30;

    // Campos que podem ser preenchidos em massa
    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
    ];

    // Campos que não devem ser apresentados nas respostas da API
    protected $hidden = [
        'password',
    ];

    /**
     * Converter os campos da base de dados
     * para os respetivos tipos de dados.
     */
    protected function casts(): array
    {
        return [
            'quiz_score' => 'integer',
            'quiz_completed_at' => 'datetime',
            'quiz_valid_until' => 'datetime',
        ];
    }

    /**
     * Determinar o estado atual da pré-avaliação.
     */
    public function quizStatus(): string
    {
        // O adotante ainda não realizou o quiz
        if (
            $this->quiz_completed_at === null ||
            $this->quiz_score === null
        ) {
            return 'not_completed';
        }

        // O adotante não obteve a pontuação necessária
        if (
            $this->quiz_score < self::QUIZ_MIN_SCORE ||
            $this->quiz_score > self::QUIZ_TOTAL_QUESTIONS
        ) {
            return 'failed';
        }

        // A aprovação já não está dentro do prazo de validade
        if (
            $this->quiz_valid_until === null ||
            $this->quiz_valid_until->lessThanOrEqualTo(now())
        ) {
            return 'expired';
        }

        // O adotante possui uma pré-avaliação válida
        return 'valid';
    }

    /**
     * Verificar se o adotante está apto
     * para submeter uma candidatura.
     */
    public function hasValidQuiz(): bool
    {
        return $this->quizStatus() === 'valid';
    }

    /**
     * Calcular a data a partir da qual o adotante
     * pode repetir o quiz após uma reprovação.
     */
    public function quizRetryAt(): ?\Illuminate\Support\Carbon
    {
        // Apenas as reprovações têm período de espera
        if ($this->quizStatus() !== 'failed') {
            return null;
        }

        return $this->quiz_completed_at
            ->copy()
            ->addDays(self::QUIZ_RETRY_DAYS);
    }

    /**
     * Verificar se o adotante pode realizar
     * uma nova pré-avaliação.
     */
    public function canTakeQuiz(): bool
    {
        $status = $this->quizStatus();

        // Impedir a repetição durante uma aprovação válida
        if ($status === 'valid') {
            return false;
        }

        // Verificar o período de espera após reprovação
        if ($status === 'failed') {
            $retryAt = $this->quizRetryAt();

            return $retryAt !== null
                && $retryAt->lessThanOrEqualTo(now());
        }

        // Permitir a primeira tentativa ou a renovação
        // de uma aprovação expirada
        return true;
    }

    /**
     * Organizar os dados da pré-avaliação
     * para apresentação na API.
     */
    public function quizData(): array
    {
        $status = $this->quizStatus();

        $retryAt = $this->quizRetryAt();

        $canTakeQuiz = $this->canTakeQuiz();

        return [
            'status' => $status,
            'approved' => $status === 'valid',
            'score' => $this->quiz_score,
            'total' => self::QUIZ_TOTAL_QUESTIONS,

            'completed_at' =>
                $this->quiz_completed_at?->toISOString(),

            'valid_until' =>
                $this->quiz_valid_until?->toISOString(),

            // Indicar se pode realizar o quiz
            'can_take_quiz' => $canTakeQuiz,

            // Data da próxima tentativa durante o período de espera
            'retry_at' => !$canTakeQuiz
                ? $retryAt?->toISOString()
                : null,
        ];
    }
}