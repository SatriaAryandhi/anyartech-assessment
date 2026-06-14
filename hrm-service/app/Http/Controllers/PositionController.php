<?php

namespace App\Http\Controllers;

use App\Models\Position;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PositionController extends Controller
{
    public function index()
    {
        $positions = Position::with('subPositions')
            ->whereNull('parent_position_id')
            ->get();

        return response()->json($positions, 200);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:100',
            'level' => 'required|integer|in:1,2,3,4',
            'division' => 'required|string|max:100',
            'parent_position_id' => 'nullable|exists:positions,id',
            'branch_id' => 'nullable|exists:branches,id',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $position = Position::create($request->all());

        return response()->json($position, 201);
    }

    public function update(Request $request, $id)
    {
        $position = Position::find($id);

        if (!$position) {
            return response()->json(['message' => 'Jabatan tidak ditemukan'], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|string|max:100',
            'level' => 'sometimes|integer|in:1,2,3,4',
            'division' => 'sometimes|string|max:100',
            'parent_position_id' => 'nullable|exists:positions,id',
            'branch_id' => 'nullable|exists:branches,id',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $position->update($request->all());

        return response()->json($position, 200);
    }

    public function destroy($id)
    {
        $position = Position::find($id);

        if (!$position) {
            return response()->json(['message' => 'Jabatan tidak ditemukan'], 404);
        }

        $position->delete();

        return response()->json(['message' => 'Jabatan berhasil dihapus'], 200);
    }
}