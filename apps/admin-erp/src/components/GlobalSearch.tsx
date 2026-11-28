import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowUpRight, Loader2 } from 'lucide-react';
import { apiFetch, type AuthUser } from '../lib/api';
import { emergencyContacts } from '../data/emergencyContacts';
import { MEDICINE_REFERENCE_ITEMS } from '../pages/MedicineReferencePanel';

type SearchSource = { module: string; resource: string; label: string; permission: string };
type SearchHit = { module: string; resource: string; label: string; row: Record<string, unknown>; path?: string };

const SOURCES: SearchSource[] = [
  { module: 'animals', resource: 'animals', label: 'Animals', permission: 'animals:read' },
  { module: 'rescue', resource: 'rescue_cases', label: 'Rescue cases', permission: 'rescue:read' },
  { module: 'medical', resource: 'medical_records', label: 'Medical records', permission: 'medical:read' },
  { module: 'medical', resource: 'vaccinations', label: 'Vaccinations', permission: 'medical:read' },
  { module: 'medical', resource: 'veterinarians', label: 'Veterinarians & clinics', permission: 'medical:read' },
  { module: 'adoptions', resource: 'adoption_applications', label: 'Adoption applications', permission: 'adoption:read' },
  { module: 'adoptions', resource: 'foster_applications', label: 'Foster applications', permission: 'adoption:read' },
  { module: 'adoptions', resource: 'adoption_agreements', label: 'Adoption agreements', permission: 'adoption:read' },
  { module: 'finance', resource: 'donors', label: 'Donors', permission: 'donations:read' },
  { module: 'finance', resource: 'donations', label: 'Donations', permission: 'donations:read' },
  { module: 'finance', resource: 'donation_receipts', label: 'Donation receipts', permission: 'donations:read' },
  { module: 'finance', resource: 'expenses', label: 'Expenses', permission: 'finance:read' },
  { module: 'finance', resource: 'financial_transactions', label: 'Ledger transactions', permission: 'finance:read' },
  { module: 'finance', resource: 'accounts', label: 'Accounts', permission: 'finance:read' },
  { module: 'finance', resource: 'fund_categories', label: 'Fund categories', permission: 'finance:read' },
  { module: 'finance', resource: 'compliance_registrations', label: 'Compliance', permission: 'compliance:read' },
  { module: 'inventory', resource: 'inventory_items', label: 'Stock catalogue', permission: 'inventory:read' },
  { module: 'inventory', resource: 'stock_movements', label: 'Stock movements / batches', permission: 'inventory:read' },
  { module: 'inventory', resource: 'suppliers', label: 'Suppliers', permission: 'inventory:read' },
  { module: 'inventory', resource: 'purchase_orders', label: 'Purchase orders', permission: 'inventory:read' },
  { module: 'volunteers', resource: 'volunteers', label: 'Volunteers / members', permission: 'volunteers:read' },
  { module: 'volunteers', resource: 'volunteer_tasks', label: 'Volunteer tasks', permission: 'volunteers:read' },
  { module: 'cms', resource: 'website_content', label: 'Website content', permission: 'cms:read' },
];

const primaryText = (resource: string, row: Record<string, unknown>) => {
  const candidates: Record<string, string[]> = {
    animals: ['name', 'animal_code'], rescue_cases: ['case_code', 'animal_description'],
    medical_records: ['diagnosis', 'visit_date'], vaccinations: ['vaccine_name', 'administered_date'],
    veterinarians: ['name', 'clinic_name'], adoption_applications: ['application_code', 'applicant_name'],
    foster_applications: ['application_code', 'applicant_name'], adoption_agreements: ['agreement_number'],
    donors: ['full_name', 'donor_code'], donations: ['transaction_reference', 'purpose'],
    donation_receipts: ['receipt_number'], expenses: ['expense_code', 'vendor_payee'],
    financial_transactions: ['txn_number', 'narration'], accounts: ['name', 'code'],
    fund_categories: ['name', 'code'], compliance_registrations: ['reg_type', 'registration_number'],
    inventory_items: ['name', 'sku'], stock_movements: ['batch_number', 'movement_type'],
    suppliers: ['name', 'contact_person'], purchase_orders: ['po_number'],
    volunteers: ['full_name', 'volunteer_code'], volunteer_tasks: ['title'],
    website_content: ['title', 'page_slug'], medicine_reference: ['name', 'category'], erp_users: ['fullName', 'email'], audit_logs: ['action', 'entityType'], emergency_contacts: ['name', 'category'],
  };
  const keys = candidates[resource] || ['name', 'title', 'id'];
  return keys.map((key) => row[key]).find((value) => value !== null && value !== undefined && String(value).trim())?.toString() || String(row.id || 'Record');
};

const secondaryText = (row: Record<string, unknown>) => Object.entries(row)
  .filter(([key, value]) => key !== 'id' && value !== null && value !== undefined && String(value).trim() && !['created_at','updated_at','deleted_at'].includes(key))
  .slice(0, 5)
  .map(([key, value]) => `${key.replaceAll('_', ' ')}: ${String(value)}`)
  .join(' · ');

export const GlobalSearch: React.FC<{ user: AuthUser }> = ({ user }) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [busy, setBusy] = useState(false);
  const [searched, setSearched] = useState(false);
  const permittedSources = useMemo(() => SOURCES.filter((source) => user.permissions.includes(source.permission)), [user.permissions]);

  const runSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    if (!term) return;
    setBusy(true); setSearched(true); setHits([]);
    const results = await Promise.all(permittedSources.map(async (source) => {
      try {
        const response = await apiFetch<{ items: Record<string, unknown>[] }>(`/api/v1/admin/modules/${source.resource}?limit=8&offset=0&q=${encodeURIComponent(term)}`);
        if (!response.success || !response.data) return [] as SearchHit[];
        return response.data.items.map((row) => ({ ...source, row }));
      } catch { return [] as SearchHit[]; }
    }));
    const extraResults: SearchHit[] = [];
    const needle = term.toLowerCase();
    if (user.permissions.includes('users:manage')) {
      try {
        const response = await apiFetch<{ users: Record<string, unknown>[] }>('/api/v1/admin/users');
        (response.success ? response.data?.users || [] : []).filter((row) => JSON.stringify(row).toLowerCase().includes(needle))
          .forEach((row) => extraResults.push({ module: 'users', resource: 'erp_users', label: 'Users & RBAC', row, path: '/users' }));
      } catch { /* Optional page search; module results remain available. */ }
    }
    if (user.permissions.includes('audit:read')) {
      try {
        const response = await apiFetch<Record<string, unknown>[]>('/api/v1/admin/audit-logs?limit=100');
        (response.success ? response.data || [] : []).filter((row) => JSON.stringify(row).toLowerCase().includes(needle))
          .forEach((row) => extraResults.push({ module: 'audit-logs', resource: 'audit_logs', label: 'Audit Trail', row, path: '/audit-logs' }));
      } catch { /* Optional page search; module results remain available. */ }
    }
    if (user.permissions.includes('inventory:read')) {
      MEDICINE_REFERENCE_ITEMS.filter((item) => (item.name + ' ' + item.category + ' ' + item.use + ' ' + item.note).toLowerCase().includes(needle))
        .forEach((item) => extraResults.push({ module: 'inventory', resource: 'medicine_reference', label: 'Medicine & Deworming Guide', row: item as unknown as Record<string, unknown>, path: '/modules/inventory?medicine=' + encodeURIComponent(item.name) }));
    }
    if (user.permissions.includes('rescue:read')) {
      emergencyContacts.filter((contact) => JSON.stringify(contact).toLowerCase().includes(needle))
        .forEach((contact) => extraResults.push({ module: 'emergency-directory', resource: 'emergency_contacts', label: 'Emergency Directory', row: contact as unknown as Record<string, unknown>, path: '/emergency-directory' }));
    }
    setHits([...results.flat(), ...extraResults].slice(0, 60));
    setBusy(false);
  };

  const openHit = (hit: SearchHit) => {
    navigate(hit.path || `/modules/${hit.module}?resource=${encodeURIComponent(hit.resource)}&q=${encodeURIComponent(query.trim())}`);
    setOpen(false);
  };

  return <>
    <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:border-orange-300 hover:text-orange-700" aria-label="Search all ERP records">
      <Search className="h-4 w-4" /><span>Search all</span><kbd className="hidden rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] text-slate-500 sm:inline">ERP</kbd>
    </button>
    {open && <div className="fixed inset-0 z-[120] flex items-start justify-center bg-slate-950/60 p-3 pt-[8vh] sm:p-8 sm:pt-[10vh]" role="dialog" aria-modal="true" aria-labelledby="global-search-title">
      <section className="flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div><h2 id="global-search-title" className="font-bold text-slate-900">Search Paw's Hopez ERP</h2><p className="text-xs text-slate-500">Search saved records, emergency contacts, users and audit history across sections you can access.</p></div>
          <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Close search"><X className="h-5 w-5" /></button>
        </header>
        <form onSubmit={runSearch} className="flex gap-2 border-b border-slate-200 p-4">
          <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search animal name, medicine, batch, expiry, donor, phone, user, case ID…" className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100" />
          <button disabled={busy || !query.trim()} className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}<span className="hidden sm:inline">Search</span></button>
        </form>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {!searched && <p className="py-10 text-center text-sm text-slate-500">Enter any keyword to search animal, rescue, medical, medicine guide, finance, inventory, volunteer, website, user, audit and emergency-directory records.</p>}
          {busy && <p className="py-10 text-center text-sm text-slate-500">Searching accessible records…</p>}
          {!busy && searched && hits.length === 0 && <p className="py-10 text-center text-sm text-slate-500">No matching records found in the sections you can access.</p>}
          {!busy && hits.length > 0 && <div className="space-y-2">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{hits.length} matching record(s) · Select a result to open it</p>
            {hits.map((hit) => <button type="button" key={hit.resource + ':' + String(hit.row.id)} onClick={() => openHit(hit)} className="flex w-full items-start justify-between gap-3 rounded-xl border border-slate-200 p-3 text-left hover:border-orange-300 hover:bg-orange-50/50">
              <span className="min-w-0"><span className="block text-sm font-bold text-slate-900">{primaryText(hit.resource, hit.row)}</span><span className="mt-1 block text-xs text-slate-500">{hit.label} · {secondaryText(hit.row)}</span></span>
              <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
            </button>)}
          </div>}
        </div>
        <footer className="border-t border-slate-200 px-5 py-3 text-[11px] text-slate-500">Results are permission-filtered. This searches saved ERP records and the emergency directory; it does not index private file contents or public website page text.</footer>
      </section>
    </div>}
  </>;
};
