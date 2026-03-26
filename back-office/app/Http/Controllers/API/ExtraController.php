<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Reservation;
use App\Models\Facture;

class ExtraController extends Controller
{
    // POST /hotel/reservations/{id}/extras
    public function addExtra(Request $request, $id)
    {
        $request->validate([
            'description' => 'required|string',
            'montant' => 'required|numeric|min:0'
        ]);

        $reservation = Reservation::findOrFail($id);

        $extra = $reservation->extras()->create([
            'description' => $request->description,
            'montant' => $request->montant,
            'created_by' => $request->user()->id ?? null,
        ]);

        

        return response()->json(['success'=>true, 'extra'=>$extra]);
    }

}
