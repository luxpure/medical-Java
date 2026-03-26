<?php

namespace App\Services\Statistics;

use Carbon\Carbon;

class PeriodResolverService
{
    /**
     * Résout la période basée sur le preset ou les dates fournies
     */
    public function resolvePeriod(?string $preset, ?string $start, ?string $end): array
    {
        $today = Carbon::today();

        if ($preset) {
            switch ($preset) {
                case 'jour':
                    return [$today->toDateString(), $today->toDateString()];
                case 'semaine':
                    return [$today->startOfWeek()->toDateString(), $today->endOfWeek()->toDateString()];
                case 'mois':
                    return [$today->startOfMonth()->toDateString(), $today->endOfMonth()->toDateString()];
                case 'trimestre':
                    $quarterStart = Carbon::create($today->year, ceil($today->month / 3) * 3 - 2, 1);
                    return [$quarterStart->toDateString(), $quarterStart->copy()->addMonths(3)->subDay()->toDateString()];
                case 'semestre':
                    $semesterStart = $today->month <= 6 
                        ? Carbon::create($today->year, 1, 1)
                        : Carbon::create($today->year, 7, 1);
                    $semesterEnd = $semesterStart->copy()->addMonths(6)->subDay();
                    return [$semesterStart->toDateString(), $semesterEnd->toDateString()];
                case 'annee':
                    return [$today->startOfYear()->toDateString(), $today->endOfYear()->toDateString()];
            }
        }

        // Dates personnalisées ou défaut
        $start = $start ?: $today->startOfMonth()->toDateString();
        $end = $end ?: $today->toDateString();

        return [$start, $end];
    }
}