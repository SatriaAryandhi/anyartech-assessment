<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Employee extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'nama_lengkap',
        'nomor_induk_karyawan',
        'alamat',
        'branch_id',
        'position_id',
        'tanggal_gabung',
        'tanggal_mulai_kontrak',
        'tanggal_akhir_kontrak',
        'status'
    ];

    protected $dates = ['deleted_at'];

    public function branch()
    {
        return $this->belongsTo(Branch::class, 'branch_id');
    }

    public function position()
    {
        return $this->belongsTo(Position::class, 'position_id');
    }
}