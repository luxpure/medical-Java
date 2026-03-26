<?php 

namespace App\Services;

use App\Models\User;
use App\Models\PasswordReset;
use App\Models\AdminVerificationCode;
use App\Mail\ResetPasswordMail;
use App\Mail\AdminVerificationCodeMail;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;

class AuthService
{
    /**
     * Inscription d'un nouvel utilisateur
     */
    public function register(array $data): User
    {
        $user = User::create([
            'nom'       => $data['nom'],
            'prenom'    => $data['prenom'],
            'email'     => $data['email'],
            'telephone' => $data['telephone'],
            'password'  => $data['password'],
            'role'      => $data['role'],
            'status'    => 'en_attente',
        ]);

        $this->sendVerificationEmail($user);

        return $user;
    }

    /**
     * Envoi de l'email de vérification
     */
    protected function sendVerificationEmail(User $user): void
    {
        $token = Str::random(60);
        Cache::put('email_verif_token_' . $token, $user->idUtilisateur, now()->addMinutes(10));

        $verificationUrl = URL::temporarySignedRoute(
            'api.verification.verify',
            now()->addHours(24),
            [
                'id'    => $user->idUtilisateur,
                'hash'  => sha1($user->email),
                'token' => $token
            ]
        );

        Mail::send('emails.verify-email', [
            'user' => $user,
            'verificationUrl' => $verificationUrl
        ], function ($message) use ($user) {
            $message->to($user->email)->subject('Vérification de votre compte Luxpure');
        });
    }

    /**
     * Vérification de l'email
     */
    public function verifyEmail(int $id, string $hash, ?string $token): array
    {
        $user = User::findOrFail($id);

        if (!hash_equals((string)$hash, sha1($user->email))) {
            throw new \Exception('Lien invalide', 400);
        }

        $cachedUserId = Cache::get('email_verif_token_' . $token);

        if (!$cachedUserId || $cachedUserId != $user->idUtilisateur) {
            throw new \Exception('Token expiré ou invalide', 403);
        }

        $user->email_verified_at = now();
        $user->save();

        $authToken = $user->createToken('authToken')->plainTextToken;

        return [
            'token' => $authToken,
            'role' => $user->role
        ];
    }

    /**
     * Connexion utilisateur
     */
    public function login(array $credentials): array
    {
        $email = strtolower(trim($credentials['email']));
        $user = User::where('email', $email)->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            throw $this->createAuthException('Email ou mot de passe incorrect.', 401);
        }

        $this->validateUserStatus($user);

        if ($user->role === 'admin') {
            return $this->handleAdminLogin($user);
        }

        return $this->generateAuthResponse($user);
    }

    /**
     * Validation du statut utilisateur
     */
    protected function validateUserStatus(User $user): void
    {
        if (!$user->email_verified_at && $user->role !== 'admin') {
            throw $this->createAuthException(
                'Vous devez vérifier votre email avant de vous connecter. Consultez votre boîte de réception.',
                403,
                ['requires_email_verification' => true]
            );
        }

        switch ($user->status) {
            case 'suspendu':
                throw $this->createAuthException(
                    'Votre compte a été suspendu. Contactez le support pour plus d\'informations.',
                    403,
                    ['account_status' => 'suspended']
                );
                
            case 'en_attente':
                if ($user->role !== 'admin') {
                    throw $this->createAuthException(
                        'Votre compte est en attente d\'approbation. Vous recevrez un email une fois validé.',
                        403,
                        ['account_status' => 'pending']
                    );
                }
                break;
                
            case 'rejete':
                throw $this->createAuthException(
                    'Votre demande de compte a été rejetée. Contactez le support pour plus d\'informations.',
                    403,
                    ['account_status' => 'rejected']
                );
                
            case 'actif':
                break;
                
            default:
                throw $this->createAuthException('Une erreur est survenue. Veuillez contacter le support.', 500);
        }
    }

    /**
     * Gestion de la connexion admin avec 2FA
     */
    protected function handleAdminLogin(User $user): array
    {
        $code = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        AdminVerificationCode::create([
            'idUtilisateur' => $user->idUtilisateur,
            'code' => $code,
            'expireLe' => now()->addMinutes(10),
            'estUtilise' => false
        ]);

        Mail::to($user->email)->send(new AdminVerificationCodeMail($code, $user));

        return [
            'data' => [
                'requires_2fa' => true,
                'user' => $this->prepareUserData($user)
            ],
            'message' => 'Un code de vérification a été envoyé à votre email.'
        ];
    }

    /**
     * Génération de la réponse d'authentification
     */
    protected function generateAuthResponse(User $user): array
    {
        $token = $user->createToken('authToken', ['*'], now()->addDays(30))->plainTextToken;

        return [
            'data' => [
                'user' => $this->prepareUserData($user),
                'token' => $token,
                'token_type' => 'Bearer',
                'expires_in' => 30 * 24 * 60
            ],
            'message' => 'Connexion réussie'
        ];
    }

    /**
     * Préparation des données utilisateur
     */
    protected function prepareUserData(User $user): array
    {
        $userData = $user->only([
            'idUtilisateur',
            'nom',
            'prenom',
            'email',
            'telephone',
            'role',
            'status',
            'email_verified_at',
            'created_at'
        ]);

        if ($user->role === 'hotel' && $user->hotel) {
            $userData['idHotel'] = $user->hotel->idHotel;
            $userData['slug'] = $user->hotel->slug;
            $userData['nomHotel'] = $user->hotel->nom;
        }

        if ($user->role === 'agence' && $user->agencePartenaire) {
            $userData['idAgence'] = $user->agencePartenaire->idAgence;
            $userData['nomAgence'] = $user->agencePartenaire->nom;
        }

        return $userData;
    }

    /**
     * Déconnexion utilisateur
     */
    public function logout(User $user): void
    {
        $user->tokens()->delete();
        
        Cache::forget('user_' . $user->id . '_hotels');
        Cache::forget('user_' . $user->id . '_reservations');
    }

    /**
     * Envoi du lien de réinitialisation de mot de passe
     */
    public function sendPasswordResetLink(string $email): void
    {
        $user = User::where('email', $email)->firstOrFail();

        PasswordReset::where('email', $email)->delete();

        $token = Str::random(64);

        PasswordReset::create([
            'email' => $email,
            'token' => hash('sha256', $token),
            'expireLe' => now()->addHour()
        ]);

        $frontendUrl = env('FRONTEND_URL', 'http://localhost:3000');
        $resetUrl = $frontendUrl . '/reset-password?token=' . $token;

        Mail::to($user->email)->send(new ResetPasswordMail($resetUrl, $user));
    }

    /**
     * Réinitialisation du mot de passe
     */
    public function resetPassword(string $token, string $password): void
    {
        $hashedToken = hash('sha256', $token);

        $passwordReset = PasswordReset::where('token', $hashedToken)
            ->where('expireLe', '>', now())
            ->first();

        if (!$passwordReset) {
            throw new \Exception('Ce lien de réinitialisation est invalide ou a expiré.', 400);
        }

        $user = User::where('email', $passwordReset->email)->firstOrFail();

        $user->password = $password;
        $user->save();

        PasswordReset::where('email', $passwordReset->email)->delete();
        $user->tokens()->delete();
    }

    /**
     * Vérification du code 2FA admin
     */
    public function verifyAdminCode(int $userId, string $code): void
    {
        $user = User::find($userId);

        if (!$user || $user->role !== 'admin') {
            throw new \Exception('Utilisateur non autorisé.', 403);
        }

        $verificationCode = AdminVerificationCode::where([
            'idUtilisateur' => $userId,
            'code' => $code,
            'estUtilise' => false
        ])->where('expireLe', '>', now())->first();

        if (!$verificationCode) {
            throw new \Exception('Code invalide ou expiré.', 401);
        }

        $verificationCode->update(['estUtilise' => true]);
    }

    /**
     * Créer une exception avec données additionnelles
     */
    protected function createAuthException(string $message, int $code, array $data = []): \Exception
    {
        $exception = new \Exception($message, $code);
        
        if (!empty($data)) {
            $exception->data = $data;
        }
        
        return $exception;
    }
}