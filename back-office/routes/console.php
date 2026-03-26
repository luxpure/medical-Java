<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('services:auto-update')
    ->everyMinute()
    ->withoutOverlapping()
    ->appendOutputTo(storage_path('logs/scheduler.log')); 

// ✅ Relances réservations (tous les jours à 09h00)
Schedule::command('reservations:send-reminders')
    ->dailyAt('9:00')
    ->withoutOverlapping()
    ->appendOutputTo(storage_path('logs/scheduler.log')); 

// ✅ Mise à jour automatique des statuts de réservation (toutes les 15 minutes)
Schedule::command('reservations:auto-update-status')
    ->everyFifteenMinutes()
    ->withoutOverlapping()
    ->appendOutputTo(storage_path('logs/scheduler.log'));