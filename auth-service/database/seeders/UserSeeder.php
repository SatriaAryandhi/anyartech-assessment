<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::firstOrCreate(
            [
                'email' => 'superadmin@anyartech.com'
            ],
            [
                'name' => 'Superadmin Anyartech',
                'password' => Hash::make('password'),
                'role' => 'superadmin',
                'branch_id' => null,
                'is_active' => 1,
            ]
        );
    }
}