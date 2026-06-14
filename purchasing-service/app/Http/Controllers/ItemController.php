<?php

namespace App\Http\Controllers;

use App\Models\Item;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ItemController extends Controller
{
    public function index(Request $request)
    {
        $query = Item::with('defaultVendor');

        // filter is_active
        if ($request->has('is_active')) {
            $query->where('is_active', $request->is_active);
        }

        // filter category
        if ($request->has('category')) {
            $query->where('category', $request->category);
        }

        // search by name / code
        if ($request->has('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%$search%")
                ->orWhere('code', 'like', "%$search%");
            });
        }

        // pagination
        $items = $query->paginate($request->get('per_page', 10));

        return response()->json($items, 200);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'code' => 'required|string|max:50|unique:items,code',
            'name' => 'required|string|max:200',
            'description' => 'nullable|string',
            'category' => 'required|string|max:100',
            'unit' => 'required|string|max:30',
            'default_vendor_id' => 'nullable|integer|exists:vendors,id',
            'last_price' => 'nullable|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $item = Item::create([
            'code' => $request->code,
            'name' => $request->name,
            'description' => $request->description,
            'category' => $request->category,
            'unit' => $request->unit,
            'default_vendor_id' => $request->default_vendor_id,
            'last_price' => $request->last_price,
            'is_active' => 1,
        ]);

        return response()->json($item->load('defaultVendor'), 201);
    }

    public function show($id)
    {
        $item = Item::with('defaultVendor')->find($id);

        if (!$item) {
            return response()->json(['message' => 'Barang tidak ditemukan'], 404);
        }

        return response()->json($item, 200);
    }

    public function update(Request $request, $id)
    {
        $item = Item::find($id);

        if (!$item) {
            return response()->json(['message' => 'Barang tidak ditemukan'], 404);
        }

        $validator = Validator::make($request->all(), [
            'code' => 'sometimes|string|max:50|unique:items,code,' . $id,
            'name' => 'sometimes|string|max:200',
            'description' => 'nullable|string',
            'category' => 'sometimes|string|max:100',
            'unit' => 'sometimes|string|max:30',
            'default_vendor_id' => 'nullable|integer|exists:vendors,id',
            'last_price' => 'nullable|numeric|min:0',
            'is_active' => 'sometimes|in:0,1',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $item->update($request->all());

        return response()->json($item->load('defaultVendor'), 200);
    }

    public function destroy($id)
    {
        $item = Item::find($id);

        if (!$item) {
            return response()->json([
                'message' => 'Barang tidak ditemukan'
            ], 404);
        }

        $item->update([
            'is_active' => 0
        ]);

        return response()->json([
            'message' => 'Barang berhasil dinonaktifkan'
        ], 200);
    }
}