<?php

namespace App\Services\Agence;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class FileStorageService
{
    public function storeLogo(UploadedFile $logo): string
    {
        $path = $logo->store('agences/logos', 'public');
        return Storage::url($path);
    }

    public function storeDocument(UploadedFile $document, int $agenceId, string $fileName): string
    {
        $path = $document->storeAs("agences/documents/{$agenceId}", $fileName, 'public');
        return Storage::url($path);
    }

    public function generateDocumentFileName(UploadedFile $file, int $index): string
    {
        return time() . '_' . $index . '_' . $file->getClientOriginalName();
    }
}