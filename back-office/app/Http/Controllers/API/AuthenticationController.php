<?php 

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Http\Requests\RegisterUserRequest;
use App\Http\Requests\LoginUserRequest;
use App\Services\AuthService;
use App\Traits\ApiResponse;

class AuthenticationController extends Controller
{
    use ApiResponse;

    protected AuthService $authService;

    public function __construct(AuthService $authService)
    {
        $this->authService = $authService;
    }

    public function register(RegisterUserRequest $request)
    {
        try {
            $user = $this->authService->register($request->validated());
            return $this->success([], "Nous vous avons envoyé un e-mail de vérification à {$user->email}.");
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), $e->getCode() ?: 500);
        }
    }

    public function verifyEmail(Request $request, $id, $hash)
    {
        try {
            $result = $this->authService->verifyEmail($id, $hash, $request->query('token'));
            
            $frontendUrl = env('FRONTEND_URL', 'http://localhost:3000');
            $redirectUrl = $frontendUrl . '/email/verify?token=' . urlencode($result['token']) . '&role=' . urlencode($result['role']);

            return redirect($redirectUrl);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], $e->getCode() ?: 400);
        }
    }

    public function login(LoginUserRequest $request)
    {
        try {
            $result = $this->authService->login($request->validated());
            return $this->success($result['data'], $result['message']);
        } catch (\Exception $e) {
            $code = $e->getCode() ?: 401;
            $data = method_exists($e, 'getData') ? $e->getData() : [];
            return $this->error($e->getMessage(), $code, $data);
        }
    }

    public function logout(Request $request)
    {
        $this->authService->logout($request->user());
        return response()->json(['message' => 'Déconnexion réussie']);
    }

    public function forgotPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email|exists:users,email'
        ], [
            'email.exists' => 'Aucun compte associé à cet email.'
        ]);

        try {
            $this->authService->sendPasswordResetLink($request->email);
            return $this->success([], 'Un email de réinitialisation a été envoyé à ' . $request->email);
        } catch (\Exception $e) {
            return $this->error('Erreur lors de l\'envoi de l\'email.', 500);
        }
    }

    public function resetPassword(Request $request)
    {
        $request->validate([
            'token' => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);

        try {
            $this->authService->resetPassword($request->token, $request->password);
            return $this->success([], 'Votre mot de passe a été réinitialisé avec succès. Vous pouvez maintenant vous connecter.');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), $e->getCode() ?: 400);
        }
    }

    public function userInfo(Request $request)
    {
        return $this->success(['user' => $request->user()]);
    }

    public function verifyAdminCode(Request $request)
    {
        $request->validate([
            'idUtilisateur' => 'required|integer|exists:users,idUtilisateur',
            'code' => 'required|string|size:6'
        ]);

        try {
            $this->authService->verifyAdminCode($request->idUtilisateur, $request->code);
            return $this->success(['verified' => true, 'message' => 'Code vérifié avec succès']);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), $e->getCode() ?: 401);
        }
    }
}