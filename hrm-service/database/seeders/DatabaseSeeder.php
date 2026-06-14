<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Branch;
use App\Models\Position;
use App\Models\Employee;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Matikan pengecekan foreign key untuk sementara waktu
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');

        // 2. Bersihkan data lama dengan urutan yang aman
        Employee::truncate();
        Position::truncate();
        Branch::truncate();

        // 3. Hidupkan kembali pengecekan foreign key setelah selesai
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        // Kita biarkan kosong tanpa data bawaan sesuai keinginan kamu, 
        // karena kita akan mengujinya secara murni memasukkan data satu per satu lewat Postman nanti.
    }
}