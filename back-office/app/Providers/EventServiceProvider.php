<?php

namespace App\Providers;

use Illuminate\Foundation\Support\Providers\EventServiceProvider as ServiceProvider;

class EventServiceProvider extends ServiceProvider
{
    /**
     * Les events et leurs listeners
     */
    protected $listen = [
        \App\Events\ReservationConfirmed::class => [
            \App\Listeners\GeneratePdfAndEmailFacture::class,
        ],
        \App\Events\ReservationCheckedOut::class => [
            \App\Listeners\GeneratePdfAndEmailFacture::class,
        ],
    ];

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        parent::boot();
    }
}
