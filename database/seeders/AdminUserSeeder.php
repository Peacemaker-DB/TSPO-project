<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => '694vhl817y7w@mail.ru'],
            [
                'name' => 'Администратор',
                'phone_number' => '+79990000000',
                'role' => 'admin',
                'password' => bcrypt('Admin123!.'),
            ]
        );
    }
}
