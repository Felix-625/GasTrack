import React, { useState } from 'react';
import {
  Flame,
  Search,
  Lock,
  Mail,
  User,
  ShoppingBag,
  Bell,
  Trash2,
  CheckCircle,
  Truck,
} from 'lucide-react';
import {
  Button,
  Input,
  Select,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Modal,
  Drawer,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Tabs,
  EmptyState,
  Skeleton,
  SkeletonCard,
  ConfirmDialog,
  showToast,
} from '../components/ui';
import { formatMoney, formatDate, formatDateTime } from '../utils/format';

export function StyleGuidePage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [activeLineTab, setActiveLineTab] = useState('tab1');

  const colorTokens = [
    { name: 'Onyx', hex: '#0D0D0D', role: 'Primary Dark / Text / Sidebar', bgClass: 'bg-onyx', textClass: 'text-bone' },
    { name: 'Bone', hex: '#F2EFEA', role: 'Primary Light / Page Background', bgClass: 'bg-bone', textClass: 'text-onyx', border: true },
    { name: 'Fern', hex: '#14532D', role: 'Secondary Green / "Money" Actions (Order, Deliver)', bgClass: 'bg-fern', textClass: 'text-white' },
    { name: 'Rust', hex: '#C15A2B', role: 'Secondary Orange-Brown / Danger / Out of Stock', bgClass: 'bg-rust', textClass: 'text-white' },
    { name: 'Slate', hex: '#1E3A5F', role: 'Secondary Navy / Info / Confirmed status', bgClass: 'bg-slate', textClass: 'text-white' },
    { name: 'Honey', hex: '#E0A800', role: 'Secondary Yellow / Highlights & Focus rings (Onyx text)', bgClass: 'bg-honey', textClass: 'text-onyx' },
  ];

  return (
    <div className="min-h-screen bg-bone text-onyx pb-20">
      {/* Top Banner */}
      <header className="bg-onyx text-bone border-b border-onyx-800 py-6 px-4 sm:px-8 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[6px] bg-honey flex items-center justify-center text-onyx shadow-xs">
              <Flame className="w-6 h-6 fill-onyx" />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl tracking-wider uppercase text-bone flex items-center gap-2">
                GASTRACK <span className="text-honey text-xs tracking-normal bg-honey/20 px-2 py-0.5 rounded font-sans font-semibold">UI KIT</span>
              </h1>
              <p className="text-xs text-onyx-300">High-fidelity Design System & Component Library</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <Badge variant="honey">Phase 1</Badge>
            <span className="text-onyx-400 hidden sm:inline">v1.0.0</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 mt-8 space-y-12">
        {/* 1. Brand Color Palette */}
        <section className="space-y-4">
          <div className="border-b border-onyx/10 pb-2">
            <h2 className="font-display text-2xl tracking-wide uppercase text-onyx">1. Brand Color Tokens</h2>
            <p className="text-xs text-onyx-500">Exact hex tokens configured in Tailwind CSS.</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {colorTokens.map((c) => (
              <div
                key={c.name}
                className={`p-4 rounded-card shadow-soft flex flex-col justify-between h-36 ${c.bgClass} ${c.textClass} ${
                  c.border ? 'border border-onyx/15' : ''
                }`}
              >
                <div>
                  <div className="font-display text-lg uppercase tracking-wider">{c.name}</div>
                  <div className="font-mono text-xs opacity-90">{c.hex}</div>
                </div>
                <div className="text-[11px] leading-tight opacity-80">{c.role}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Typography & Formatting */}
        <section className="space-y-4">
          <div className="border-b border-onyx/10 pb-2">
            <h2 className="font-display text-2xl tracking-wide uppercase text-onyx">2. Typography & Formatting</h2>
            <p className="text-xs text-onyx-500">Bebas Neue for condensed industrial display, Inter for UI body & forms.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Typography Scales</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-xs text-onyx-400 uppercase font-semibold">Display Title (Bebas Neue)</div>
                  <div className="font-display text-3xl tracking-wider text-onyx uppercase">
                    GASTRACK CYLINDER STORE
                  </div>
                </div>
                <div>
                  <div className="text-xs text-onyx-400 uppercase font-semibold">Subheading (Bebas Neue)</div>
                  <div className="font-display text-xl tracking-wide text-onyx uppercase">
                    INVENTORY & ORDER QUEUE MANAGEMENT
                  </div>
                </div>
                <div>
                  <div className="text-xs text-onyx-400 uppercase font-semibold">Body Sans (Inter Regular & Medium)</div>
                  <p className="text-sm text-onyx leading-relaxed">
                    GasTrack provides inventory tracking, counter swap sales, and delivery dispatching with atomic SQL stock protection.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Formatters (Philippine Peso & Manila Time)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex justify-between items-center py-2 border-b border-onyx/5">
                  <span className="text-onyx-400">formatMoney(1250)</span>
                  <span className="font-bold text-fern text-base">{formatMoney(1250)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-onyx/5">
                  <span className="text-onyx-400">formatMoney(950.5)</span>
                  <span className="font-bold text-onyx text-base">{formatMoney(950.5)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-onyx/5">
                  <span className="text-onyx-400">formatDate(now)</span>
                  <span className="font-medium text-onyx">{formatDate(new Date())}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-onyx-400">formatDateTime(now)</span>
                  <span className="font-medium text-onyx">{formatDateTime(new Date())}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 3. Buttons */}
        <section className="space-y-4">
          <div className="border-b border-onyx/10 pb-2">
            <h2 className="font-display text-2xl tracking-wide uppercase text-onyx">3. Button Variants & Sizes</h2>
            <p className="text-xs text-onyx-500">Focus rings in honey (2px). Fern for high-value "money" actions.</p>
          </div>

          <Card>
            <CardContent className="space-y-6">
              <div>
                <h4 className="text-xs font-semibold text-onyx-400 uppercase mb-3">Variants</h4>
                <div className="flex flex-wrap gap-3 items-center">
                  <Button variant="primary">Primary (Onyx)</Button>
                  <Button variant="success">Order Now (Fern)</Button>
                  <Button variant="secondary">Secondary Outline</Button>
                  <Button variant="danger">Cancel / Delete (Rust)</Button>
                  <Button variant="ghost">Ghost Button</Button>
                  <Button variant="link">Slate Link</Button>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-onyx-400 uppercase mb-3">With Icons & States</h4>
                <div className="flex flex-wrap gap-3 items-center">
                  <Button variant="success" icon={ShoppingBag}>Place Order</Button>
                  <Button variant="primary" icon={Search}>Search Customer</Button>
                  <Button variant="danger" icon={Trash2}>Remove Item</Button>
                  <Button variant="primary" loading>Processing...</Button>
                  <Button variant="secondary" disabled>Disabled State</Button>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-onyx-400 uppercase mb-3">Sizes (sm, md, lg)</h4>
                <div className="flex flex-wrap gap-3 items-center">
                  <Button size="sm" variant="primary">Small (sm)</Button>
                  <Button size="md" variant="primary">Medium (md)</Button>
                  <Button size="lg" variant="success">Large (lg) Action</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* 4. Badges */}
        <section className="space-y-4">
          <div className="border-b border-onyx/10 pb-2">
            <h2 className="font-display text-2xl tracking-wide uppercase text-onyx">4. Badges & Status Indicators</h2>
            <p className="text-xs text-onyx-500">Order statuses and stock levels mapped directly to brand roles.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Order Status Badges</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2.5 items-center">
                <Badge status="pending">Pending</Badge>
                <Badge status="confirmed">Confirmed</Badge>
                <Badge status="out_for_delivery">Out for Delivery</Badge>
                <Badge status="delivered">Delivered</Badge>
                <Badge status="cancelled">Cancelled</Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Inventory Stock Badges</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2.5 items-center">
                <Badge stockStatus="in_stock">In Stock (25)</Badge>
                <Badge stockStatus="low_stock">Low Stock (3 &lt; 5)</Badge>
                <Badge stockStatus="out_of_stock">Out of Stock (0)</Badge>
                <Badge variant="neutral">Generic Tag</Badge>
                <Badge variant="honey">Honey Accent</Badge>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 5. Inputs & Form Controls */}
        <section className="space-y-4">
          <div className="border-b border-onyx/10 pb-2">
            <h2 className="font-display text-2xl tracking-wide uppercase text-onyx">5. Form Inputs & Selects</h2>
            <p className="text-xs text-onyx-500">All interactive inputs feature rounded-[6px] and visible 2px honey focus rings.</p>
          </div>

          <Card>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                <Input
                  label="Customer Full Name"
                  placeholder="e.g. John Dela Cruz"
                  required
                  leftIcon={User}
                />
                <Input
                  label="Password Field"
                  type="password"
                  placeholder="Enter your password"
                  required
                />
                <Input
                  label="Search with Error"
                  placeholder="Search cylinder brand..."
                  leftIcon={Search}
                  error="Brand not found in catalogue"
                />
                <Select
                  label="LPG Cylinder Size"
                  options={[
                    { value: '2.7', label: '2.7 kg (Camping / Portable)' },
                    { value: '11', label: '11 kg (Standard Household)' },
                    { value: '22', label: '22 kg (Commercial Kitchen)' },
                    { value: '50', label: '50 kg (Industrial)' },
                  ]}
                />
                <Select
                  label="Select with Error"
                  error="Delivery rider is required"
                  options={[
                    { value: '', label: 'Select rider...' },
                    { value: '3', label: 'Alex Rider' },
                  ]}
                />
                <Input
                  label="Disabled Field"
                  value="Read-only System Value"
                  disabled
                />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* 6. Tabs & Tables */}
        <section className="space-y-4">
          <div className="border-b border-onyx/10 pb-2">
            <h2 className="font-display text-2xl tracking-wide uppercase text-onyx">6. Navigation Tabs & Data Table</h2>
            <p className="text-xs text-onyx-500">Responsive tables with clean borders and subtle zebra highlights.</p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Tabs
                tabs={[
                  { id: 'all', label: 'All Products', badge: 4 },
                  { id: '11kg', label: '11 kg', badge: 2 },
                  { id: '22kg', label: '22 kg', badge: 1 },
                  { id: '2.7kg', label: '2.7 kg', badge: 1 },
                ]}
                activeTab={activeTab}
                onChange={setActiveTab}
              />

              <Tabs
                variant="line"
                tabs={[
                  { id: 'tab1', label: 'Active Orders' },
                  { id: 'tab2', label: 'Completed' },
                ]}
                activeTab={activeLineTab}
                onChange={setActiveLineTab}
              />
            </div>

            <Table>
              <TableHeader>
                <TableRow hover={false}>
                  <TableHead>Brand & Size</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Full Qty</TableHead>
                  <TableHead>Empty Qty</TableHead>
                  <TableHead>Stock Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-bold">Brand A (11 kg)</TableCell>
                  <TableCell>{formatMoney(950)}</TableCell>
                  <TableCell className="font-semibold text-fern">25</TableCell>
                  <TableCell>10</TableCell>
                  <TableCell><Badge stockStatus="in_stock">In Stock</Badge></TableCell>
                  <TableCell className="text-right"><Button size="sm" variant="secondary">Edit</Button></TableCell>
                </TableRow>
                <TableRow highlight>
                  <TableCell className="font-bold">Brand A (22 kg)</TableCell>
                  <TableCell>{formatMoney(1850)}</TableCell>
                  <TableCell className="font-semibold text-honey-600">3</TableCell>
                  <TableCell>4</TableCell>
                  <TableCell><Badge stockStatus="low_stock">Low Stock</Badge></TableCell>
                  <TableCell className="text-right"><Button size="sm" variant="secondary">Edit</Button></TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-bold">Brand B (11 kg)</TableCell>
                  <TableCell>{formatMoney(920)}</TableCell>
                  <TableCell className="font-semibold text-rust">0</TableCell>
                  <TableCell>15</TableCell>
                  <TableCell><Badge stockStatus="out_of_stock">Out of Stock</Badge></TableCell>
                  <TableCell className="text-right"><Button size="sm" variant="secondary">Edit</Button></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </section>

        {/* 7. Modals, Drawers & Interactive Feedback */}
        <section className="space-y-4">
          <div className="border-b border-onyx/10 pb-2">
            <h2 className="font-display text-2xl tracking-wide uppercase text-onyx">7. Modals, Drawers & Toasts</h2>
            <p className="text-xs text-onyx-500">Accessible overlay components and responsive slide-out panels.</p>
          </div>

          <Card>
            <CardContent className="flex flex-wrap gap-4 items-center">
              <Button variant="primary" onClick={() => setModalOpen(true)}>
                Open Sample Modal
              </Button>
              <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
                Open Slide-Over Drawer
              </Button>
              <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                Open Confirm Dialog
              </Button>
              <Button
                variant="success"
                onClick={() => showToast.success('Order confirmed successfully!')}
              >
                Trigger Success Toast
              </Button>
              <Button
                variant="danger"
                onClick={() => showToast.error('Stock quantity cannot be zero')}
              >
                Trigger Error Toast
              </Button>
            </CardContent>
          </Card>
        </section>

        {/* 8. Skeletons & Empty States */}
        <section className="space-y-4">
          <div className="border-b border-onyx/10 pb-2">
            <h2 className="font-display text-2xl tracking-wide uppercase text-onyx">8. Empty States & Loading Skeletons</h2>
            <p className="text-xs text-onyx-500">Graceful feedback during loading and zero-item scenarios.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <EmptyState
              title="No Orders Found"
              description="You have not placed any cylinder orders yet. Browse our catalog to order your first LPG tank."
              actionLabel="Browse Products"
              onAction={() => showToast.success('Redirecting to shop...')}
            />

            <SkeletonCard />
          </div>
        </section>
      </main>

      {/* Interactive Modal Demo */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Supplier Delivery"
        description="Add newly replenished cylinder quantities to inventory."
      >
        <div className="space-y-4">
          <Select
            label="LPG Cylinder Product"
            options={[
              { value: '1', label: 'Brand A (11 kg)' },
              { value: '2', label: 'Brand A (22 kg)' },
              { value: '3', label: 'Brand B (11 kg)' },
            ]}
          />
          <Input label="Quantity Delivered" type="number" placeholder="e.g. 25" defaultValue="20" />
          <div className="flex justify-end gap-3 pt-4 border-t border-onyx/10">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="success" onClick={() => { setModalOpen(false); showToast.success('Delivery recorded!'); }}>
              Save Delivery
            </Button>
          </div>
        </div>
      </Modal>

      {/* Interactive Drawer Demo */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Order #00124 Details"
        description="Placed by John Dela Cruz via Online Store"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>Close</Button>
            <Button variant="success" onClick={() => { setDrawerOpen(false); showToast.success('Order marked Confirmed'); }}>
              Confirm Order
            </Button>
          </>
        }
      >
        <div className="space-y-4 text-sm">
          <div className="p-3 bg-bone-100 rounded-[6px] space-y-1">
            <div className="text-xs font-semibold uppercase text-onyx-400">Delivery Address</div>
            <div className="font-medium">123 Sampaguita St, Brgy. Central, Quezon City</div>
            <div className="text-xs text-onyx-500">Contact: 0917-123-4567</div>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase text-onyx-400 mb-2">Order Items</div>
            <div className="border border-onyx/10 rounded-[6px] p-3 flex justify-between items-center">
              <div>
                <div className="font-bold">Brand A 11 kg (Cylinder Swap)</div>
                <div className="text-xs text-onyx-400">Qty: 2 × PHP 950.00</div>
              </div>
              <div className="font-bold text-base">{formatMoney(1900)}</div>
            </div>
          </div>

          <div className="pt-2 border-t border-onyx/10 flex justify-between font-bold text-base">
            <span>Total Payable:</span>
            <span className="text-fern">{formatMoney(1950)}</span>
          </div>
        </div>
      </Drawer>

      {/* Interactive Confirm Dialog Demo */}
      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          showToast.success('Order cancelled successfully.');
        }}
        title="Cancel This Order?"
        message="Are you sure you want to cancel Order #00124? This status change is final and cannot be undone."
        confirmText="Yes, Cancel Order"
        variant="danger"
      />
    </div>
  );
}

export default StyleGuidePage;
