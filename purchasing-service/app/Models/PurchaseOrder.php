<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PurchaseOrder extends Model
{
    use HasFactory;

    protected $fillable = [
        'po_number',
        'branch_id',
        'branch_name',
        'branch_code',
        'vendor_id',
        'requested_by',
        'status',
        'tanggal_po',
        'tanggal_dibutuhkan',
        'tanggal_pengiriman',
        'total_amount',
        'catatan',
        'rejection_reason',
        'approved_by',
        'approved_at'
    ];

    public function vendor()
    {
        return $this->belongsTo(Vendor::class, 'vendor_id');
    }

    public function items()
    {
        return $this->hasMany(PurchaseOrderItem::class, 'purchase_order_id');
    }
}