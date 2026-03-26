<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Carbon\Carbon;

class ReservationService extends Model
{
    protected $table = 'reservation_services';

    protected $fillable = [
        'reservation_id',
        'client_name',
        'client_email',
        'client_phone',
        'client_type',
        'service_id',
        'quantity',
        'unit_price',
        'total_price',
        'discount_amount',
        'tax_amount',
        'final_price',
        'service_date',
        'service_time',
        'status',
        'payment_status',
        'paid_amount',
        'notes',
        'special_requests',
        'staff_assigned',
        'cancellation_reason',
        'confirmed_by',
        'confirmed_at',
        'completed_at',
        'cancelled_at',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'unit_price' => 'decimal:2',
        'total_price' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'final_price' => 'decimal:2',
        'paid_amount' => 'decimal:2',
        'service_date' => 'date',
        'service_time' => 'datetime:H:i',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'confirmed_at' => 'datetime',
        'completed_at' => 'datetime',
        'cancelled_at' => 'datetime',
    ];

    protected $appends = ['balance', 'is_fully_paid', 'can_be_cancelled', 'can_be_modified'];

    // Relations
    public function reservation(): BelongsTo
    {
        return $this->belongsTo(Reservation::class, 'reservation_id', 'reservation_id');
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(HotelServices::class, 'service_id', 'services_id');
    }

    /*public function assignedStaff(): BelongsTo
    {
        return $this->belongsTo(User::class, 'staff_assigned');
    }

    public function confirmedByStaff(): BelongsTo
    {
        return $this->belongsTo(User::class, 'confirmed_by');
    }*/

   /* public function review(): HasOne
    {
        return $this->hasOne(ServiceReview::class);
    }

    public function notifications(): HasMany
    {
        return $this->hasMany(ServiceNotification::class);
    }

    public function history(): HasMany
    {
        return $this->hasMany(ServiceHistory::class);
    }*/

    // Scopes
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeConfirmed($query)
    {
        return $query->where('status', 'confirmed');
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }

    public function scopeCancelled($query)
    {
        return $query->where('status', 'cancelled');
    }

    public function scopeForDate($query, $date)
    {
        return $query->where('service_date', $date);
    }

    public function scopeUpcoming($query)
    {
        return $query->where('service_date', '>=', now()->format('Y-m-d'))
                    ->whereIn('status', ['pending', 'confirmed']);
    }

    public function scopePast($query)
    {
        return $query->where('service_date', '<', now()->format('Y-m-d'));
    }

    public function scopeUnpaid($query)
    {
        return $query->where(function($q) {
            $q->where('payment_status', 'unpaid')
              ->orWhere('payment_status', 'partial');
        });
    }

    public function scopeForReservation($query, $reservationId)
    {
        return $query->where('reservation_id', $reservationId);
    }

    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    public function scopeByPaymentStatus($query, $paymentStatus)
    {
        return $query->where('payment_status', $paymentStatus);
    }

    // Methods
    public function confirm($staffId = null)
    {
        $this->status = 'confirmed';
        $this->confirmed_at = now();
        $this->confirmed_by = $staffId;
        $this->save();

        //$this->logHistory('confirmed', null, $staffId);
        //$this->sendNotification('booking_confirmation');

        return $this;
    }

    public function start($staffId = null)
    {
        if ($this->status !== 'confirmed') {
            throw new \Exception("Le service doit être confirmé avant démarrage");
        }

        $this->status = 'in_progress';
        //$this->started_at = now();
        //$this->started_by = $staffId;
        $this->save();

        return $this;
    }

    public function complete($staffId = null)
    {
        if ($this->status !== 'in_progress') {
            throw new \Exception("Le service doit être en cours avant d'être terminé");
        }

        $this->status = 'completed';
        $this->completed_at = now();
        //$this->completed_by = $staffId;
        $this->save();

        return $this;
    }

    public function close()
    {
        if ($this->status !== 'completed') {
            throw new \Exception("Seul un service terminé peut être clôturé");
        }

        if (!in_array($this->payment_status, ['paid', 'charged_to_room'])) {
            throw new \Exception("Le paiement doit être réglé ou facturé");
        }

        $this->status = 'closed';
        $this->closed_at = now();

        $this->save();

        return $this;
    }

    public function cancel($reason = null, $staffId = null, $refund = false)
    {
        $oldStatus = $this->status;

        if (in_array($oldStatus, ['in_progress', 'completed', 'closed'])) {
            throw new \Exception("Impossible d'annuler un service déjà démarré");
        }
        
        $this->status = 'cancelled';
        $this->cancellation_reason = $reason;
        $this->cancelled_at = now();
        
        if ($refund) {
            $this->payment_status = 'refunded';
        }
        
        $this->save();

        // Libérer la disponibilité
        $this->releaseAvailability();

        /*$this->logHistory('cancelled', $oldStatus, $staffId, [
            'reason' => $reason,
            'refund' => $refund
        ]);*/

        //$this->sendNotification('cancellation');

        return $this;
    }

    public function canTransitionTo($newStatus)
    {
        $allowedTransitions = [
            'pending' => ['confirmed', 'cancelled'],
            'confirmed' => ['in_progress', 'cancelled'],
            'in_progress' => ['completed'],
            'completed' => ['closed'],
        ];

        return in_array($newStatus, $allowedTransitions[$this->status] ?? []);
    }

    public function chargeToRoom()
    {
        if ($this->status !== 'completed') {
            throw new \Exception("Le service doit être terminé pour être facturé à la chambre");
        }

        $this->payment_status = 'charged_to_room';
        $this->status = 'closed';
        $this->closed_at = now();
        $this->save();

        return $this;
    }

    public function updatePayment($amount, $status = null)
    {
        $this->paid_amount += $amount;
        
        if ($status) {
            $this->payment_status = $status;
        } else {
            if ($this->paid_amount >= $this->final_price) {
                $this->payment_status = 'paid';
            } elseif ($this->paid_amount > 0) {
                $this->payment_status = 'partial';
            }
        }
        if ($this->payment_status === 'paid' && $this->status === 'completed') {
            $this->status = 'closed';
            $this->closed_at = now();
        }
        
        $this->save();

        /*$this->logHistory('modified', null, null, [
            'payment_added' => $amount,
            'new_paid_amount' => $this->paid_amount
        ]);*/

        return $this;
    }

    public function applyDiscount($amount, $reason = null)
    {
        $this->discount_amount = $amount;
        $this->final_price = $this->total_price - $amount + $this->tax_amount;
        $this->save();

        /*$this->logHistory('modified', null, null, [
            'discount_applied' => $amount,
            'reason' => $reason
        ]);*/

        return $this;
    }

    /*
    public function assignStaff($staffId)
    {
        $this->staff_assigned = $staffId;
        $this->save();

        $this->logHistory('modified', null, $staffId, [
            'staff_assigned' => $staffId
        ]);

        return $this;
    }*/

    protected function releaseAvailability()
    {
        if ($this->service_time) {
            ServiceAvailability::where('service_id', $this->service_id)
                ->where('date', $this->service_date)
                ->where('time', $this->service_time->format('H:i:s'))
                ->decrement('booked', $this->quantity);
        }
    }

    /*public function sendNotification($type)
    {
        // À implémenter avec  système de notifications
        // Exemple simple :
        
        ServiceNotification::create([
            'reservation_service_id' => $this->id,
            'notification_type' => $type,
            'channel' => 'email',
            'recipient' => $this->reservation->guest->email ?? '',
            'status' => 'pending',
        ]);
        
    }*/

    /*protected function logHistory($action, $oldStatus = null, $performedBy = null, $additionalChanges = [])
    {
        ServiceHistory::create([
            'reservation_service_id' => $this->id,
            'action' => $action,
            'old_status' => $oldStatus,
            'new_status' => $this->status,
            'changes' => json_encode($additionalChanges),
            'performed_by' => $performedBy,
            'performed_by_type' => $performedBy ? 'staff' : 'system',
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
        ]);
    }*/

    // Accessors
    public function getBalanceAttribute()
    {
        return max(0, $this->final_price - $this->paid_amount);
    }

    public function getIsFullyPaidAttribute()
    {
        return $this->paid_amount >= $this->final_price;
    }

    public function getCanBeCancelledAttribute()
    {
        return in_array($this->status, ['pending', 'confirmed']) 
               && $this->service_date >= now()->format('Y-m-d');
    }

    public function getCanBeModifiedAttribute()
    {
        return in_array($this->status, ['pending', 'confirmed'])
               && $this->service_date > now()->format('Y-m-d');
    }

    public function getStatusLabelAttribute()
    {
        return [
            'pending' => 'En attente',
            'confirmed' => 'Confirmé',
            'in_progress' => 'En cours',
            'completed' => 'Terminé',
            'closed' => 'Clôturé',
            'cancelled' => 'Annulé',
        ][$this->status] ?? $this->status;
    }

    public function getPaymentStatusLabelAttribute()
    {
        return [
            'unpaid' => 'Non payé',
            'partial' => 'Partiellement payé',
            'charged_to_room' => 'Facturé à la chambre',
            'paid' => 'Payé',
            'refunded' => 'Remboursé',
        ][$this->payment_status] ?? $this->payment_status;
    }
}