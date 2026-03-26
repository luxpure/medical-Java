<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Models\Chambre;
use App\Observers\ChambreObserver;
use App\Services\Agence\HotelSearchService;
use App\Services\Agence\HotelFilterService;
use App\Services\Agence\HotelFormatterService;
use App\Services\Reservation\Helpers\PricingCalculatorService;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(PricingCalculatorService::class, function ($app) {
            return new PricingCalculatorService();
        });
        
        $this->app->singleton(HotelFilterService::class, function ($app) {
            return new HotelFilterService();
        });
        
        $this->app->singleton(HotelFormatterService::class, function ($app) {
            return new HotelFormatterService($app->make(PricingCalculatorService::class));
        });
        
        $this->app->singleton(HotelSearchService::class, function ($app) {
            return new HotelSearchService(
                $app->make(HotelFilterService::class),
                $app->make(HotelFormatterService::class),
                $app->make(PricingCalculatorService::class)
            );
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Chambre::observe(ChambreObserver::class);
    }
}
