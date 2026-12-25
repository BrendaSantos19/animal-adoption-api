<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Application extends Model
{
    use SoftDeletes;

    // Estados considerados ativos nas regras de negócio
    public const ACTIVE_STATUSES = [
        'submitted',
        'under-review',
    ];

    // Campos que podem ser preenchidos em massa
    protected $fillable = [
        'animal_id',
        'adopter_id',
        'status',
        'rejection_reason',
    ];

    // Filtra apenas as candidaturas ativas
    public function scopeActive(Builder $query): Builder
    {
        return $query->whereIn(
            'status',
            self::ACTIVE_STATUSES
        );
    }

    // Relação com o animal
    public function animal()
    {
        return $this->belongsTo(Animal::class);
    }

    // Relação com o adotante
    public function adopter()
    {
        return $this->belongsTo(Adopter::class);
    }
}