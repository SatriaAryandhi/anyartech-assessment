<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class BranchController extends Controller
{
    public function index()
    {
        $branches = Branch::with('children')
            ->whereNull('parent_id')
            ->get();

        return response()->json($branches, 200);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:100',
            'code' => 'required|string|max:20|unique:branches,code',
            'parent_id' => 'nullable|exists:branches,id',
            'address' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $branch = Branch::create([
            'name' => $request->name,
            'code' => $request->code,
            'parent_id' => $request->parent_id,
            'address' => $request->address,
            'is_active' => 1,
        ]);

        return response()->json($branch, 201);
    }

    public function update(Request $request, $id)
    {
        $branch = Branch::find($id);

        if (!$branch) {
            return response()->json(['message' => 'Cabang tidak ditemukan'], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|string|max:100',
            'code' => 'sometimes|string|max:20|unique:branches,code,' . $id,
            'parent_id' => 'nullable|exists:branches,id',
            'address' => 'nullable|string',
            'is_active' => 'sometimes|in:0,1',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $branch->update($request->only(['name', 'code', 'parent_id', 'address', 'is_active']));

        return response()->json($branch, 200);
    }

    public function destroy($id)
    {
        $branch = Branch::find($id);

        if (!$branch) {
            return response()->json(['message' => 'Cabang tidak ditemukan'], 404);
        }

        $branch->update([
            'is_active' => 0
        ]);

        return response()->json(['message' => 'Cabang berhasil dihapus'], 200);
    }
}