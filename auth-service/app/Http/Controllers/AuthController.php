<?php

namespace App\Http\Controllers;


use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required|string|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $credentials = $request->only('email', 'password');

        if (!$accessToken = Auth::guard('api')->attempt($credentials)) {
            return response()->json([
                'error' => 'Email atau password salah!'
            ], 401);
        }

        $user = Auth::guard('api')->user();

        if (!$user->is_active) {
            return response()->json([
                'error' => 'Akun Anda dinonaktifkan oleh admin.'
            ], 403);
        }

        $refreshToken = Auth::guard('api')
            ->claims([
                'is_refresh' => true
            ])
            ->setTTL(1440 * 14)
            ->fromUser($user);

        return response()->json([
            'access_token' => $accessToken,
            'token_type' => 'bearer',
            'expires_in' => Auth::guard('api')->factory()->getTTL() * 60,
            'refresh_token' => $refreshToken
        ], 200);
    }

    public function me()
    {
        $user = Auth::guard('api')->user();

        if (!$user) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        return response()->json($user);
    }

    public function logout(Request $request)
    {
        $validator = Validator::make(
            $request->all(),
            [
                'refresh_token' => 'required|string'
            ]
        );

        if ($validator->fails()) {
            return response()->json(
                $validator->errors(),
                400
            );
        }
        JWTAuth::setToken(
            $request->refresh_token
        );

        JWTAuth::invalidate(true);
        Auth::guard('api')->logout();

        return response()->json([
            'message' => 'Berhasil logout, token sudah tidak valid lagi.'
        ]);
    }

    public function refresh(Request $request)
    {
        $validator = Validator::make(
            $request->all(),
            [
                'refresh_token' => 'required|string'
            ]
        );

        if ($validator->fails()) {
            return response()->json(
                $validator->errors(),
                400
            );
        }

        try {
            JWTAuth::setToken($request->refresh_token);
            
            $user = JWTAuth::authenticate();

            if (!$user) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'User tidak ditemukan.'
                ], 401);
            }

            $newAccessToken = Auth::guard('api')->fromUser($user);

            JWTAuth::invalidate(true);

            $newRefreshToken = Auth::guard('api')->claims(['is_refresh' => true])->setTTL(1440 * 14)->fromUser($user);

            return response()->json([
                'status' => 'success',
                'access_token' => $newAccessToken,
                'token_type' => 'bearer',
                'expires_in' => Auth::guard('api')->factory()->getTTL() * 60,
                'refresh_token' => $newRefreshToken
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Refresh token tidak valid atau sudah kedaluwarsa, silakan login kembali.'
            ], 401);
        }
    }

    public function index()
    {
        if (Auth::guard('api')->user()->role !== 'superadmin') {
            return response()->json(['message' => 'Forbidden. Superadmin only.'], 403);
        }

        $users = User::latest()->get();
        return response()->json($users, 200);
    }

    public function store(Request $request)
    {
        if (Auth::guard('api')->user()->role !== 'superadmin') {
            return response()->json(['message' => 'Forbidden. Superadmin only.'], 403);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:150',
            'email' => 'required|string|email|max:150|unique:users',
            'password' => 'required|string|min:6',
            'role' => 'required|in:superadmin,admin_hrd,admin_cabang,karyawan,admin_purchasing,staff_purchasing',
            'branch_id' => 'nullable|integer',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role,
            'branch_id' => $request->branch_id,
            'is_active' => 1,
        ]);

        return response()->json([
            'message' => 'User created successfully',
            'user' => $user
        ], 201);
    }

    public function update(Request $request, $id)
    {
        if (Auth::guard('api')->user()->role !== 'superadmin') {
            return response()->json(['message' => 'Forbidden. Superadmin only.'], 403);
        }

        $user = User::find($id);
        if (!$user) {
            return response()->json(['message' => 'User not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|string|max:150',
            'role' => 'sometimes|in:superadmin,admin_hrd,admin_cabang,karyawan,admin_purchasing,staff_purchasing',
            'branch_id' => 'nullable|integer',
            'is_active' => 'sometimes|in:0,1'
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $user->update($request->only(['name', 'role', 'branch_id', 'is_active']));

        return response()->json([
            'message' => 'User updated successfully',
            'user' => $user
        ], 200);
    }

    public function show($id)
    {    
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'status' => 'error',
                'message' => 'User tidak ditemukan'
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'data' => $user
        ], 200);
    }

    public function destroy($id)
    {
        if (Auth::guard('api')->user()->role !== 'superadmin') {
            return response()->json([
                'message' => 'Forbidden. Superadmin only.'
            ], 403);
        }
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'status' => 'error',
                'message' => 'User tidak ditemukan'
            ], 404);
        }

        $user->update([
            'is_active' => 0
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'User berhasil dinonaktifkan'
        ], 200);
    }
}