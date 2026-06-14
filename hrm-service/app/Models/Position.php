<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Position extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'level',
        'division',
        'parent_position_id',
        'branch_id'
    ];

    /**
     * Relasi ke Atasan (Parent Position)
     */
    public function parentPosition()
    {
        return $this->belongsTo(Position::class, 'parent_position_id');
    }

    /**
     * Relasi ke Bawahan (Child Positions)
     */
    public function subPositions()
    {
        return $this->hasMany(
            Position::class,
            'parent_position_id'
        )->with('subPositions');
    }

    /**
     * Relasi ke Cabang terkait (jika scope-nya spesifik cabang tertentu)
     */
    public function branch()
    {
        return $this->belongsTo(Branch::class, 'branch_id');
    }
}