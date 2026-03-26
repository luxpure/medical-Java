<?php

namespace App\Services\Hotel;

use App\Models\HotelServices;
use App\Models\ServicePricingRule;
use Carbon\Carbon;

class ServicePricingCalculator
{
    /**
     * Calculer le prix avec toutes les règles
     */
    public function calculate(HotelServices $service, array $data)
    {
        $quantity = $data['quantity'] ?? 1;
        $date = Carbon::parse($data['service_date']);
        $time = $data['service_time'] ?? null;

        // Prix de base
        $unitPrice = $service->price;

        // 🔥 Calculer les jours d'avance (pas de validation date ici)
        $advanceDays = max(0, now()->startOfDay()->diffInDays($date->startOfDay(), false));

        // Appliquer les règles de tarification
        $appliedRules = [];
        $rules = ServicePricingRule::where('service_id', $service->services_id)
            ->where('is_active', true)
            ->orderBy('priority', 'asc')
            ->get();

        foreach ($rules as $rule) {
            if ($rule->appliesTo($date, $time, $quantity, $advanceDays)) {
                $oldPrice = $unitPrice;
                $unitPrice = $rule->calculatePrice($unitPrice);
                
                $appliedRules[] = [
                    'rule_name' => $rule->rule_name,
                    'type' => $rule->rule_type,
                    'value' => $rule->adjustment_value,
                    'old_price' => round($oldPrice, 2),
                    'new_price' => round($unitPrice, 2),
                ];
            }
        }

        // Calculs finaux
        $totalPrice = $unitPrice * $quantity;
        $discountAmount = $data['discount_amount'] ?? 0;
        $taxRate = $data['tax_rate'] ?? 0;
        $taxAmount = ($totalPrice - $discountAmount) * ($taxRate / 100);
        $finalPrice = $totalPrice - $discountAmount + $taxAmount;

        return [
            'unit_price' => round($unitPrice, 2),
            'total_price' => round($totalPrice, 2),
            'discount_amount' => round($discountAmount, 2),
            'tax_amount' => round($taxAmount, 2),
            'final_price' => round($finalPrice, 2),
            'applied_rules' => $appliedRules,
        ];
    }
}