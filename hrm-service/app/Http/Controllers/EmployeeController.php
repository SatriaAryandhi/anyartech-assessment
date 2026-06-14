<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use App\Models\Position;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class EmployeeController extends Controller
{
    public function index(Request $request)
    {
        $query = Employee::with(['branch', 'position']);

        if ($request->has('search') && $request->search != '') {
            $query->where(function($q) use ($request) {
                $q->where('nama_lengkap', 'like', '%' . $request->search . '%')
                  ->orWhere('nomor_induk_karyawan', 'like', '%' . $request->search . '%');
            });
        }

        if ($request->has('status') && $request->status != '') {
            $query->where('status', $request->status);
        }

        if ($request->has('branch_id') && $request->branch_id != '') {
            $query->where('branch_id', $request->branch_id);
        }

        if ($request->has('division') && $request->division != '') {
            $query->whereHas('position', function($q) use ($request) {
                $q->where('division', $request->division);
            });
        }

        if ($request->has('level') && $request->level != '') {
            $query->whereHas('position', function($q) use ($request) {
                $q->where('level', $request->level);
            });
        }

        $perPage = $request->get('per_page', 10);
        return response()->json($query->paginate($perPage), 200);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'user_id' => 'required|integer',
            'nama_lengkap' => 'required|string|max:150',
            'nomor_induk_karyawan' => 'required|string|max:30|unique:employees,nomor_induk_karyawan',
            'alamat' => 'required|string',
            'branch_id' => 'required|exists:branches,id',
            'position_id' => 'required|exists:positions,id',
            'tanggal_gabung' => 'required|date',
            'tanggal_mulai_kontrak' => 'required|date',
            'tanggal_akhir_kontrak' => 'nullable|date|after_or_equal:tanggal_mulai_kontrak',
            'status' => 'required|in:aktif,nonaktif,kontrak_berakhir',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $employee = Employee::create($request->all());

        return response()->json($employee, 201);
    }

    public function show($id)
    {
        $employee = Employee::withTrashed()->with(['branch', 'position'])->find($id);

        if (!$employee) {
            return response()->json(['message' => 'Karyawan tidak ditemukan'], 404);
        }

        return response()->json($employee, 200);
    }

    public function update(Request $request, $id)
    {
        $employee = Employee::find($id);

        if (!$employee) {
            return response()->json(['message' => 'Karyawan tidak ditemukan'], 404);
        }

        $validator = Validator::make($request->all(), [
            'user_id' => 'sometimes|integer',
            'nama_lengkap' => 'sometimes|string|max:150',
            'nomor_induk_karyawan' => 'sometimes|string|max:30|unique:employees,nomor_induk_karyawan,' . $id,
            'alamat' => 'sometimes|string',
            'branch_id' => 'sometimes|exists:branches,id',
            'position_id' => 'sometimes|exists:positions,id',
            'tanggal_gabung' => 'sometimes|date',
            'tanggal_mulai_kontrak' => 'sometimes|date',
            'tanggal_akhir_kontrak' => 'nullable|date|after_or_equal:tanggal_mulai_kontrak',
            'status' => 'sometimes|in:aktif,nonaktif,kontrak_berakhir',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $employee->update($request->all());

        return response()->json($employee, 200);
    }

    public function destroy($id)
    {
        $employee = Employee::find($id);

        if (!$employee) {
            return response()->json(['message' => 'Karyawan tidak ditemukan'], 404);
        }

        $employee->update([
            'status' => 'nonaktif'
        ]);

        $employee->delete();

        return response()->json(['message' => 'Karyawan berhasil dihapus (Soft Delete)'], 200);
    }

    public function orgTree($id)
    {
        $employee = Employee::withTrashed()->with(['branch', 'position'])->find($id);

        if (!$employee) {
            return response()->json(['message' => 'Karyawan tidak ditemukan'], 404);
        }

        $currentPosition = $employee->position;
        $hierarchy = [];

        if ($currentPosition && $currentPosition->parent_position_id) {
            $atasanPosition = Position::find($currentPosition->parent_position_id);
            if ($atasanPosition) {
                $atasan = Employee::where('position_id', $atasanPosition->id)->first();
                $hierarchy['atasan'] = $atasan ? [
                    'nama' => $atasan->nama_lengkap,
                    'jabatan' => $atasanPosition->name,
                    'level' => $atasanPosition->level
                ] : [
                    'nama' => 'Belum Ada Pejabat Definitif',
                    'jabatan' => $atasanPosition->name
                ];
            }
        } else {
            $hierarchy['atasan'] = null; 
        }

        $hierarchy['karyawan_ini'] = [
            'nama' => $employee->nama_lengkap,
            'nomor_induk' => $employee->nomor_induk_karyawan,
            'jabatan' => $currentPosition ? $currentPosition->name : 'Tidak Ada Jabatan',
            'level' => $currentPosition ? $currentPosition->level : null,
            'cabang' => $employee->branch ? $employee->branch->name : 'Tidak Ada Cabang',
            'status_sistem' => $employee->trashed() ? 'Terhapus (Soft Delete)' : 'Aktif'
        ];

        if ($currentPosition) {
            $bawahanPositions = Position::where('parent_position_id', $currentPosition->id)->pluck('id');
            $bawahan = Employee::whereIn('position_id', $bawahanPositions)->get();
            
            $hierarchy['bawahan'] = $bawahan->map(function($b) {
                return [
                    'nama' => $b->nama_lengkap,
                    'nomor_induk' => $b->nomor_induk_karyawan,
                    'jabatan' => $b->position ? $b->position->name : 'Staff'
                ];
            });
        } else {
            $hierarchy['bawahan'] = [];
        }

        return response()->json([
            'message' => 'Berhasil mengambil pohon organisasi karyawan',
            'data' => $hierarchy
        ], 200);
    }
}