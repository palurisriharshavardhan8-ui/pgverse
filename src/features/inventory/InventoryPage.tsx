import { useMemo, useState } from 'react';
import { BedDouble, CheckCircle2, Clock, Lock, Plus, Wrench, LayoutGrid, List, X } from 'lucide-react';
import { Card, StatusBadge } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatINRFromPaise, rupeesToPaise } from '@/lib/currency';
import {
  calculateOccupancyStats,
  canManuallyTransitionBedStatus,
  type BedStatus,
} from '@/features/inventory/bedStateMachine';
import { addHyderabadStay, type HyderabadStay } from '@/features/properties/home/hyderabadStays';

interface DemoBed {
  id: string;
  bedLabel: string;
  status: BedStatus;
  roomNumber: string;
  floorName: string;
  sharingType: 'single' | 'double' | 'triple';
  defaultRentPaise: number;
}

const INITIAL_DEMO_BEDS: DemoBed[] = [
  { id: 'b1', bedLabel: '101-A', status: 'occupied', roomNumber: '101', floorName: '1st Floor', sharingType: 'double', defaultRentPaise: 950000 },
  { id: 'b2', bedLabel: '101-B', status: 'vacant', roomNumber: '101', floorName: '1st Floor', sharingType: 'double', defaultRentPaise: 950000 },
  { id: 'b3', bedLabel: '102-A', status: 'reserved', roomNumber: '102', floorName: '1st Floor', sharingType: 'single', defaultRentPaise: 1400000 },
  { id: 'b4', bedLabel: '201-A', status: 'occupied', roomNumber: '201', floorName: '2nd Floor', sharingType: 'triple', defaultRentPaise: 750000 },
  { id: 'b5', bedLabel: '201-B', status: 'maintenance', roomNumber: '201', floorName: '2nd Floor', sharingType: 'triple', defaultRentPaise: 750000 },
  { id: 'b6', bedLabel: '201-C', status: 'blocked', roomNumber: '201', floorName: '2nd Floor', sharingType: 'triple', defaultRentPaise: 750000 },
];

const STATUS_META: Record<
  BedStatus,
  { label: string; tone: 'success' | 'info' | 'warning' | 'danger' | 'neutral'; icon: typeof BedDouble }
> = {
  vacant: { label: 'Vacant', tone: 'success', icon: CheckCircle2 },
  reserved: { label: 'Reserved', tone: 'info', icon: Clock },
  occupied: { label: 'Occupied', tone: 'neutral', icon: BedDouble },
  maintenance: { label: 'Maintenance', tone: 'warning', icon: Wrench },
  blocked: { label: 'Blocked', tone: 'danger', icon: Lock },
};

export function InventoryPage() {
  const [beds, setBeds] = useState<DemoBed[]>(INITIAL_DEMO_BEDS);
  const [statusFilter, setStatusFilter] = useState<BedStatus | 'all'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [propName, setPropName] = useState('');
  const [propArea, setPropArea] = useState<HyderabadStay['area']>('Madhapur');
  const [propLandmark, setPropLandmark] = useState('');
  const [propRent, setPropRent] = useState('9500');
  const [propBeds, setPropBeds] = useState('6');
  const [publishNotice, setPublishNotice] = useState<string | null>(null);

  const stats = useMemo(() => calculateOccupancyStats(beds), [beds]);
  const filteredBeds = useMemo(
    () => (statusFilter === 'all' ? beds : beds.filter((b) => b.status === statusFilter)),
    [beds, statusFilter],
  );

  const handleManualTransition = (bedId: string, targetStatus: BedStatus) => {
    setBeds((prev) =>
      prev.map((bed) =>
        bed.id === bedId && canManuallyTransitionBedStatus(bed.status, targetStatus)
          ? { ...bed, status: targetStatus }
          : bed,
      ),
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Property Inventory & Bed Map</h1>
          <p className="text-sm text-slate-600">
            Canonical hierarchy: Organization → Property → Building → Floor → Room → Bed
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={() => setShowPublishModal(true)}>
            <Plus className="h-4 w-4" />
            Publish Hyderabad Listing
          </Button>
          <Button
            variant={viewMode === 'grid' ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => setViewMode('grid')}
          >
            <LayoutGrid className="h-4 w-4" />
            Bed Map
          </Button>
          <Button
            variant={viewMode === 'list' ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <List className="h-4 w-4" />
            List View
          </Button>
        </div>
      </div>

      {publishNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          {publishNotice}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500">Occupancy Rate</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-slate-900">{stats.occupancyRatePercent}%</p>
          <p className="text-xs text-slate-500">{stats.occupied}/{stats.sellableBeds} sellable beds</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500">Vacant</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-emerald-700">{stats.vacant}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500">Reserved</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-indigo-700">{stats.reserved}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500">Maintenance</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-amber-700">{stats.maintenance}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500">Blocked</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-rose-700">{stats.blocked}</p>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', 'vacant', 'reserved', 'occupied', 'maintenance', 'blocked'] as const).map((status) => (
          <Button
            key={status}
            size="sm"
            variant={statusFilter === status ? 'default' : 'outline'}
            onClick={() => setStatusFilter(status)}
          >
            {status === 'all' ? 'All Beds' : STATUS_META[status].label}
          </Button>
        ))}
      </div>

      {viewMode === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBeds.map((bed) => {
            const meta = STATUS_META[bed.status];
            const Icon = meta.icon;
            return (
              <Card key={bed.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Bed {bed.bedLabel}</p>
                    <p className="text-xs text-slate-500">
                      {bed.floorName} • Room {bed.roomNumber} ({bed.sharingType})
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1">
                    <Icon className="h-3.5 w-3.5 text-slate-500" />
                    <StatusBadge label={meta.label} tone={meta.tone} />
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-800">
                  Default Rent: {formatINRFromPaise(bed.defaultRentPaise)}/mo
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {canManuallyTransitionBedStatus(bed.status, 'vacant') && (
                    <Button size="sm" variant="outline" onClick={() => handleManualTransition(bed.id, 'vacant')}>
                      Mark Vacant
                    </Button>
                  )}
                  {canManuallyTransitionBedStatus(bed.status, 'maintenance') && (
                    <Button size="sm" variant="outline" onClick={() => handleManualTransition(bed.id, 'maintenance')}>
                      Maintenance
                    </Button>
                  )}
                  {canManuallyTransitionBedStatus(bed.status, 'blocked') && (
                    <Button size="sm" variant="outline" onClick={() => handleManualTransition(bed.id, 'blocked')}>
                      Block
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Bed</th>
                <th className="px-4 py-3">Floor / Room</th>
                <th className="px-4 py-3">Sharing</th>
                <th className="px-4 py-3">Default Rent</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredBeds.map((bed) => {
                const meta = STATUS_META[bed.status];
                return (
                  <tr key={bed.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{bed.bedLabel}</td>
                    <td className="px-4 py-3 text-slate-600">{bed.floorName} • {bed.roomNumber}</td>
                    <td className="px-4 py-3 capitalize text-slate-600">{bed.sharingType}</td>
                    <td className="px-4 py-3 text-slate-900">{formatINRFromPaise(bed.defaultRentPaise)}</td>
                    <td className="px-4 py-3"><StatusBadge label={meta.label} tone={meta.tone} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}

      {showPublishModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <Card className="w-full max-w-md space-y-4 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Publish Hyderabad PG Listing
              </h2>
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (propName.trim().length < 2) return;
                const base2Share = rupeesToPaise(Number(propRent) || 8500);
                const created = addHyderabadStay({
                  name: propName.trim(),
                  area: propArea,
                  landmark: propLandmark.trim() || `Near ${propArea} Main Road`,
                  genderPolicy: 'co_ed',
                  sharingOptions: ['1-Sharing', '2-Sharing', '3-Sharing', '4-Sharing'],
                  sharingBaseRentPaise: {
                    '1-Sharing': base2Share + 400000,
                    '2-Sharing': base2Share,
                    '3-Sharing': Math.max(400000, base2Share - 150000),
                    '4-Sharing': Math.max(350000, base2Share - 250000),
                  },
                  foodAddonPaise: 200000,
                  acAddonPaise: 150000,
                  depositPaise: rupeesToPaise((Number(propRent) || 8500) * 1.5),
                  freeBeds: Math.max(0, Number(propBeds) || 4),
                  image: '/images/pg-room-executive.png',
                  amenities: { food: true, ac: true, wifi: true, double: true },
                  houseRules: ['3-time meals optional', 'Biometric gate access'],
                });
                setPublishNotice(
                  `Published "${created.name}" (${created.area}, Hyderabad) — now live on Discover PGs!`,
                );
                setPropName('');
                setPropLandmark('');
                setShowPublishModal(false);
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-medium text-slate-700">Property Name</label>
                <input
                  required
                  value={propName}
                  onChange={(e) => setPropName(e.target.value)}
                  placeholder="e.g., Jubilee Hills Executive PG"
                  className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Hyderabad Area</label>
                  <select
                    value={propArea}
                    onChange={(e) => setPropArea(e.target.value as HyderabadStay['area'])}
                    className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="Madhapur">Madhapur</option>
                    <option value="Gachibowli">Gachibowli</option>
                    <option value="Kondapur">Kondapur</option>
                    <option value="Hitec City">Hitec City</option>
                    <option value="Kukatpally">Kukatpally</option>
                    <option value="Banjara Hills">Banjara Hills</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Monthly Rent (₹)</label>
                  <input
                    type="number"
                    min="1000"
                    value={propRent}
                    onChange={(e) => setPropRent(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Landmark</label>
                  <input
                    value={propLandmark}
                    onChange={(e) => setPropLandmark(e.target.value)}
                    placeholder="400m from Metro"
                    className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Free Beds</label>
                  <input
                    type="number"
                    min="0"
                    value={propBeds}
                    onChange={(e) => setPropBeds(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                Publish to Hyderabad Discovery
              </Button>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
