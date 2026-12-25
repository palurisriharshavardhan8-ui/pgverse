import { Card, StatusBadge } from '@/components/ui/Card';
import { formatINRFromPaise } from '@/lib/currency';
import {
  calculateDepositSettlement,
  calculateGstPaise,
  calculateLateFeePaise,
  calculateProratedRentPaise,
} from '@/features/billing/billingMath';

export function FinancePage() {
  const prorated = calculateProratedRentPaise({
    monthlyRentPaise: 950000,
    daysInBillingPeriod: 30,
    occupiedDays: 18,
  });
  const lateFee = calculateLateFeePaise({
    outstandingPaise: 950000,
    daysOverdue: 7,
    graceDays: 3,
    feeType: 'fixed',
    feeValue: 25000,
  });
  const gst = calculateGstPaise(prorated, 0);
  const settlement = calculateDepositSettlement({
    depositHeldPaise: 1500000,
    outstandingInvoicesPaise: 0,
    damageDeductionsPaise: 120000,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Finance, Ledger & Deposits</h1>
          <p className="text-sm text-slate-600">
            Phase 5: Immutable ledger events, integer paise precision, deposit liabilities, and checkout settlement.
          </p>
        </div>
        <StatusBadge label="Immutable Ledger Enforced" tone="success" />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="space-y-1 p-4">
          <p className="text-xs font-medium text-slate-500">Prorated Rent Sample (18/30 days)</p>
          <p className="text-xl font-bold text-slate-900">{formatINRFromPaise(prorated)}</p>
          <p className="text-xs text-slate-500">GST: {formatINRFromPaise(gst)}</p>
        </Card>
        <Card className="space-y-1 p-4">
          <p className="text-xs font-medium text-slate-500">Late Fee Sample (Day 7, 3-day grace)</p>
          <p className="text-xl font-bold text-amber-700">{formatINRFromPaise(lateFee)}</p>
          <p className="text-xs text-slate-500">Requires approval to waive</p>
        </Card>
        <Card className="space-y-1 p-4">
          <p className="text-xs font-medium text-slate-500">Deposit Settlement Sample</p>
          <p className="text-xl font-bold text-emerald-700">
            Refund {formatINRFromPaise(settlement.netRefundToResidentPaise)}
          </p>
          <p className="text-xs text-slate-500">
            Held ₹15,000 − Deductions {formatINRFromPaise(settlement.totalDeductionsPaise)}
          </p>
        </Card>
      </div>
    </div>
  );
}
