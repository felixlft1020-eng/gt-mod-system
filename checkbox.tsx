import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Layout from '@/components/Layout';
import { FileText, Search } from 'lucide-react';

interface AuditEntry {
  id: number;
  action: string;
  target: string;
  performed_by: string;
  reason: string | null;
  server: string;
  created_at: string;
}

export default function AuditPage() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function load() {
      let query = supabase.from('bangt_audit').select('*').order('created_at', { ascending: false }).limit(100);
      if (search) query = query.or(`target.ilike.%${search}%,performed_by.ilike.%${search}%`);
      const { data } = await query;
      setEntries(data || []);
      setLoading(false);
    }
    load();
  }, [search]);

  const formatDate = (d: string) => new Date(d).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });

  const actionColor = (action: string) => {
    if (action.includes('BAN') || action.includes('DELETE')) return 'bg-destructive/15 text-destructive';
    if (action.includes('UNBAN') || action.includes('CREATE')) return 'bg-success/15 text-success';
    return 'bg-primary/15 text-primary';
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><FileText className="h-6 w-6 text-primary" /> Audit Log</h1>
          <p className="text-sm text-muted-foreground">Alle Moderationsaktionen im Überblick</p>
        </div>
      </div>

      <div className="relative max-w-sm mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Suchen…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-secondary border border-border rounded-md pl-9 pr-4 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-secondary">
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Aktion</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Ziel</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Durchgeführt von</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Grund</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Server</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Datum</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-10 text-muted-foreground">Laden…</td></tr>
              ) : entries.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-10 text-muted-foreground">Keine Einträge gefunden</td></tr>
              ) : entries.map(e => (
                <tr key={e.id} className="border-t border-border hover:bg-muted/50 transition">
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${actionColor(e.action)}`}>{e.action}</span>
                  </td>
                  <td className="px-4 py-3 font-medium">{e.target}</td>
                  <td className="px-4 py-3 text-muted-foreground">{e.performed_by}</td>
                  <td className="px-4 py-3 text-muted-foreground max-w-[200px] truncate">{e.reason || '—'}</td>
                  <td className="px-4 py-3 text-muted-foreground">{e.server}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(e.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
