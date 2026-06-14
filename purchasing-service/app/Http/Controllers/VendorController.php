<?php

namespace App\Http\Controllers;

use App\Models\Vendor;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class VendorController extends Controller
{
    public function index(Request $request)
    {
        $query = Vendor::query();

        // filter is_active
        if ($request->has('is_active')) {
            $query->where('is_active', $request->is_active);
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
        $vendors = $query->paginate($request->get('per_page', 10));

        return response()->json($vendors);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:150',
            'code' => 'required|string|max:30|unique:vendors,code',
            'contact_person' => 'required|string|max:100',
            'phone' => 'required|string|max:30',
            'email' => 'nullable|email|max:150',
            'address' => 'required|string',
            'npwp' => 'nullable|string|max:30',
            'payment_term_days' => 'required|integer|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $vendor = Vendor::create([
            'name' => $request->name,
            'code' => $request->code,
            'contact_person' => $request->contact_person,
            'phone' => $request->phone,
            'email' => $request->email,
            'address' => $request->address,
            'npwp' => $request->npwp,
            'payment_term_days' => $request->payment_term_days,
            'is_active' => 1,
        ]);

        return response()->json($vendor, 201);
    }

    public function show($id)
    {
        $vendor = Vendor::find($id);

        if (!$vendor) {
            return response()->json(['message' => 'Vendor tidak ditemukan'], 404);
        }

        return response()->json($vendor, 200);
    }

    public function update(Request $request, $id)
    {
        $vendor = Vendor::find($id);

        if (!$vendor) {
            return response()->json(['message' => 'Vendor tidak ditemukan'], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|string|max:150',
            'code' => 'sometimes|string|max:30|unique:vendors,code,' . $id,
            'contact_person' => 'sometimes|string|max:100',
            'phone' => 'sometimes|string|max:30',
            'email' => 'nullable|email|max:150',
            'address' => 'sometimes|string',
            'npwp' => 'nullable|string|max:30',
            'payment_term_days' => 'sometimes|integer|min:0',
            'is_active' => 'sometimes|in:0,1',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $vendor->update($request->all());

        return response()->json($vendor, 200);
    }

    public function destroy($id)
    {
        $vendor = Vendor::find($id);

        if (!$vendor) {
            return response()->json(['message' => 'Vendor tidak ditemukan'], 404);
        }

        $vendor->update(['is_active' => 0]);

        return response()->json(['message' => 'Vendor dinonaktifkan'], 200);
    }

    public function purchaseHistory($id)
    {
        $vendor = Vendor::find($id);

        if (!$vendor) {
            return response()->json(['message' => 'Vendor tidak ditemukan'], 404);
        }

        $history = $vendor->purchaseOrders()
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($history);
    }
}