<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Acrescentar os dados da pré-avaliação
     * à tabela dos adotantes.
     */
    public function up(): void
    {
        Schema::table('adopters', function (Blueprint $table) {

            // Pontuação obtida no quiz (0 a 5)
            $table->unsignedTinyInteger('quiz_score')->nullable();

            // Data e hora de conclusão do quiz
            $table->timestamp('quiz_completed_at')->nullable();

            // Data limite de validade da aprovação
            $table->timestamp('quiz_valid_until')->nullable();

        });
    }

    /**
     * Remover os campos caso seja necessário
     * reverter esta migration.
     */
    public function down(): void
    {
        Schema::table('adopters', function (Blueprint $table) {

            $table->dropColumn([
                'quiz_score',
                'quiz_completed_at',
                'quiz_valid_until',
            ]);

        });
    }
};