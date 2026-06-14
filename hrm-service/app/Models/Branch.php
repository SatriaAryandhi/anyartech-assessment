<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Branch extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'parent_id',
        'address',
        'is_active'
    ];

    /**
     * Relasi ke Parent Cabang (Atasan Wilayah/Area)
     */
    public function parent()
    {
        return $this->belongsTo(Branch::class, 'parent_id');
    }

    /**
     * Relasi ke Child Cabang (Sub-Cabang/Ranting di bawahnya)
     */
    public function children()
    {
        return $this->hasMany(
            Branch::class,
            'parent_id'
        )->with('children');
    }
}