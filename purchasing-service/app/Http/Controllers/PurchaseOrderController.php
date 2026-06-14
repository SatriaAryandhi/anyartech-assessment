<?php

namespace App\Http\Controllers;

use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\Item;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class PurchaseOrderController extends Controller
{
    private function flattenBranches(array $branches, array &$result = [])
    {
        foreach ($branches as $branch) {
            $result[] = $branch;

            if (!empty($branch['children'])) {
                $this->flattenBranches(
                    $branch['children'],
                    $result
                );
            }
        }
    }

    public function index(Request $request)
    {
        $user = $request->get('auth_user');
        $query = PurchaseOrder::with('items');

        if (in_array($user['role'], ['staff_purchasing', 'admin_cabang'])) {
            $query->where('branch_id', $user['branch_id']);
        }

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }
        if ($request->has('branch_id') && !in_array($user['role'], ['staff_purchasing', 'admin_cabang'])) {
            $query->where('branch_id', $request->branch_id);
        }
        if ($request->has('vendor_id')) {
            $query->where('vendor_id', $request->vendor_id);
        }
        if ($request->has('start_date') && $request->has('end_date')) {
            $query->whereBetween('tanggal_po', [$request->start_date, $request->end_date]);
        }

        return response()->json($query->paginate(10), 200);
    }

    public function store(Request $request)
    {
        $user = $request->get('auth_user');

        $validator = Validator::make($request->all(), [
            'branch_id' => 'required|integer',
            'vendor_id' => 'required|integer|exists:vendors,id',
            'tanggal_po' => 'required|date',
            'tanggal_dibutuhkan' => 'nullable|date',
            'catatan' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        if (in_array($user['role'], ['staff_purchasing', 'admin_cabang']) && $user['branch_id'] != $request->branch_id) {
            return response()->json(['message' => 'Anda hanya bisa membuat PO untuk cabang Anda sendiri'], 403);
        }

        try {
            $token = $request->bearerToken();

            $response = Http::withToken($token)->get('http://employee-service:8000/api/branches');
            
            if ($response->failed()) {
                return response()->json(['message' => 'Gagal verifikasi data cabang ke Employee/HRM Service'], 500);
            }

            $paginationResult = $response->json();
            
            $branches = isset($paginationResult['data'])
                    ? $paginationResult['data']
                    : $paginationResult;

                $flattenBranches = [];

                $this->flattenBranches(
                    $branches,
                    $flattenBranches
                );

                $targetBranch = collect(
                    $flattenBranches
                )->firstWhere(
                    'id',
                    (int)$request->branch_id
                );

            if (!$targetBranch || !$targetBranch['is_active']) {
                return response()->json(['message' => 'Cabang tidak ditemukan di HRIS atau statusnya sedang nonaktif'], 400);
            }

            $tahun = date('Y', strtotime($request->tanggal_po));
            $branchCode = $targetBranch['code'];

            $latestPo = PurchaseOrder::where('branch_code', $branchCode)
                ->whereYear('tanggal_po', $tahun)
                ->orderBy('id', 'desc')
                ->first();

            $nextUrut = 1;
            if ($latestPo) {
                $parts = explode('/', $latestPo->po_number);
                $nextUrut = (int) end($parts) + 1;
            }
            $nomorUrut = str_pad($nextUrut, 4, '0', STR_PAD_LEFT);
            $poNumber = "PO/{$branchCode}/{$tahun}/{$nomorUrut}";

            $po = PurchaseOrder::create([
                'po_number' => $poNumber,
                'branch_id' => $request->branch_id,
                'branch_name' => $targetBranch['name'],
                'branch_code' => $branchCode,
                'vendor_id' => $request->vendor_id,
                'requested_by' => $user['id'],
                'status' => 'draft',
                'tanggal_po' => $request->tanggal_po,
                'tanggal_dibutuhkan' => $request->tanggal_dibutuhkan,
                'catatan' => $request->catatan,
                'total_amount' => 0
            ]);

            return response()->json($po, 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Terjadi kesalahan sistem internal',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function show($id, Request $request)
    {
        $user = $request->get('auth_user');
        $po = PurchaseOrder::with([
            'items',
            'vendor',
        ])->find($id);

        if (!$po) {
            return response()->json(['message' => 'PO tidak ditemukan'], 404);
        }

        if (in_array($user['role'], ['staff_purchasing', 'admin_cabang']) && $po->branch_id != $user['branch_id']) {
            return response()->json(['message' => 'Akses ditolak'], 403);
        }

        return response()->json($po, 200);
    }

    public function updateItems(Request $request, $id)
    {
        $user = $request->get('auth_user');
        $po = PurchaseOrder::find($id);

        if (!$po) {
            return response()->json(['message' => 'PO tidak ditemukan'], 404);
        }

        if ($po->status !== 'draft') {
            return response()->json(['message' => 'Item hanya bisa diedit ketika status PO masih draft'], 400);
        }

        if (in_array($user['role'], ['staff_purchasing', 'admin_cabang']) && $po->branch_id != $user['branch_id']) {
            return response()->json(['message' => 'Akses ditolak'], 403);
        }

        $validator = Validator::make($request->all(), [
            'items' => 'required|array',
            'items.*.item_id' => 'required|integer|exists:items,id',
            'items.*.quantity' => 'required|numeric|min:0.01',
            'items.*.unit_price' => 'required|numeric|min:0',
            'items.*.notes' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        DB::beginTransaction();
        try {
            PurchaseOrderItem::where('purchase_order_id', $po->id)->delete();

            $totalAmount = 0;

            foreach ($request->items as $itemData) {
                $masterItem = Item::find($itemData['item_id']);
                $subtotal = $itemData['quantity'] * $itemData['unit_price'];
                $totalAmount += $subtotal;

                PurchaseOrderItem::create([
                    'purchase_order_id' => $po->id,
                    'item_id' => $itemData['item_id'],
                    'item_name' => $masterItem->name,
                    'quantity' => $itemData['quantity'],
                    'unit' => $masterItem->unit,
                    'unit_price' => $itemData['unit_price'],
                    'subtotal' => $subtotal,
                    'notes' => $itemData['notes'] ?? null
                ]);
            }

            $po->update(['total_amount' => $totalAmount]);
            DB::commit();

            return response()->json($po->load('items'), 200);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Gagal memproses item PO'], 500);
        }
    }

    public function submit(Request $request, $id)
    {
        $user = $request->get('auth_user');
        $po = PurchaseOrder::find($id);

        if (!$po || $po->status !== 'draft') {
            return response()->json(['message' => 'PO tidak ditemukan atau tidak berstatus draft'], 400);
        }

        if (in_array($user['role'], ['staff_purchasing', 'admin_cabang']) && $po->branch_id != $user['branch_id']) {
            return response()->json(['message' => 'Akses ditolak'], 403);
        }
        
        if ($po->items()->count() === 0) {
            return response()->json([
                'message' => 'PO harus memiliki minimal 1 item sebelum disubmit'
            ], 400);
        }

        $po->update(['status' => 'submitted']);
        return response()->json($po, 200);
    }

    public function approve(Request $request, $id)
    {
        $user = $request->get('auth_user');

        if (!in_array($user['role'], ['superadmin', 'admin_purchasing'])) {
            return response()->json(['message' => 'Hanya admin purchasing yang dapat menyetujui PO'], 403);
        }

        $po = PurchaseOrder::find($id);

        if (!$po || $po->status !== 'submitted') {
            return response()->json(['message' => 'PO tidak ditemukan atau tidak dalam status pending approval'], 400);
        }

        $po->update([
            'status' => 'approved',
            'approved_by' => $user['id'],
            'approved_at' => now()
        ]);

        return response()->json($po, 200);
    }

    public function reject(Request $request, $id)
    {
        $user = $request->get('auth_user');

        if (!in_array($user['role'], ['superadmin', 'admin_purchasing'])) {
            return response()->json(['message' => 'Hanya admin purchasing yang dapat menolak PO'], 403);
        }

        $validator = Validator::make($request->all(), [
            'rejection_reason' => 'required|string'
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $po = PurchaseOrder::find($id);

        if (!$po || $po->status !== 'submitted') {
            return response()->json(['message' => 'PO tidak ditemukan atau tidak dalam status pending approval'], 400);
        }

        $po->update([
            'status' => 'rejected',
            'rejection_reason' => $request->rejection_reason,
            'approved_by' => $user['id'],
            'approved_at' => now()
        ]);

        return response()->json($po, 200);
    }

    public function receive(Request $request, $id)
    {
        $user = $request->get('auth_user');
        $po = PurchaseOrder::with('items')->find($id);

        if (!$po || $po->status !== 'approved') {
            return response()->json(['message' => 'PO tidak ditemukan atau belum disetujui'], 400);
        }

        if (in_array($user['role'], ['staff_purchasing', 'admin_cabang']) && $po->branch_id != $user['branch_id']) {
            return response()->json(['message' => 'Akses ditolak'], 403);
        }

        DB::beginTransaction();
        try {
            $po->update([
                'status' => 'received',
                'tanggal_pengiriman' => now()
            ]);

            foreach ($po->items as $poItem) {
                Item::where('id', $poItem->item_id)->update([
                    'last_price' => $poItem->unit_price
                ]);
            }

            DB::commit();
            return response()->json($po, 200);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Gagal memproses penerimaan barang'], 500);
        }
    }

    public function cancel(Request $request, $id)
    {
        $user = $request->get('auth_user');
        $po = PurchaseOrder::find($id);

        if (!$po || !in_array($po->status, ['draft', 'submitted'])) {
            return response()->json(['message' => 'PO tidak dapat dibatalkan pada status saat ini'], 400);
        }

        if (in_array($user['role'], ['staff_purchasing', 'admin_cabang']) && $po->branch_id != $user['branch_id']) {
            return response()->json(['message' => 'Akses ditolak'], 403);
        }

        $po->update(['status' => 'cancelled']);
        return response()->json($po, 200);
    }
}