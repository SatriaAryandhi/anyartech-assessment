<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('positions', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->tinyInteger('level'); // 1=Staff, 2=Supervisor, 3=Manager, 4=Direktur 
            $table->string('division', 100);
            
            $table->unsignedBigInteger('parent_position_id')->nullable(); 
            
            $table->unsignedBigInteger('branch_id')->nullable(); 
            
            $table->timestamps();

            $table->foreign('parent_position_id')->references('id')->on('positions')->onDelete('set null');
            
            $table->foreign('branch_id')->references('id')->on('branches')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('positions');
    }
};
