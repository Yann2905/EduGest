<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Lance le seeder du super admin
        $this->call([
            SuperAdminSeeder::class,
        ]);
    }
}