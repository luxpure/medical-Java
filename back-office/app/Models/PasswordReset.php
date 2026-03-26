<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PasswordReset extends Model
{
    protected $fillable = ['email', 'token', 'expireLe'];

    protected $casts = [
        'expireLe' => 'datetime',
    ];
}