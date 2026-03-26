<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class ChambresExport implements FromArray, WithHeadings, WithStyles, WithTitle
{
    protected $chambres;

    public function __construct(array $chambres)
    {
        $this->chambres = $chambres;
    }

    public function array(): array
    {
        return $this->chambres;
    }

    public function headings(): array
    {
        return [
            'NUM',
            'NUMÉRO',
            'TYPE',
            'CAPACITÉ',
            'PRIX NUITÉE',
            'SUPERFICIE',
            'STATUT',
            'DISPONIBLE EXTERNE',
            'ACTIVE',
            'ÉQUIPEMENTS',
            'DERNIÈRE MISE À JOUR'
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            // Style pour l'en-tête
            1 => [
                'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                'fill' => ['fillType' => 'solid', 'startColor' => ['rgb' => '3498DB']]
            ],
            // Alignement du texte
            'A:K' => [
                'alignment' => ['vertical' => 'center']
            ],
        ];
    }

    public function title(): string
    {
        return 'Chambres';
    }
}