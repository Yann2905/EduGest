<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        // Crée le compte super admin
        // C'est le compte principal qui gère toutes les écoles
        User::create([
            'ecole_id'           => null,
            'classe_id'          => null,
            'nom'                => 'Admin',
            'prenom'             => 'Super',
            'email'              => 'superadmin@edugest.com',
            'matricule'          => 'SUPERADMIN001',
            'password'           => Hash::make('admin@2024'),
            'role'               => 'super_admin',
            'premiere_connexion' => false,
        ]);
    }
}