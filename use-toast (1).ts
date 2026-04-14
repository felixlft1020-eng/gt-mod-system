import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Layout from '@/components/Layout';
import { Ban, Plus, Search, Trash2, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface BanRecord {
  id: number;
  uuid: string;
  username: string;
  reason: string;
  banned_by: string;
  server: string;
  created_at: string;
  expires_at: string | null;
  active: boolean;
  ban_type: string;
}

export default function BansPage() {
  const { user } = useAuth();
  const [bans, setBans] = useState<BanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ uuid: '', username: '', reason: '', ban_type: 'BAN', server: 'all', expires_at: '' });
  const [creating, setCreating] = useState(false);

  const load = async () => {
    setLoading(true);
    let query = supabase.from('bangt_bans').select('*').order('created_at', { ascending: false }).limit(100);
    if (filter === 'active') query = query.eq('active', true);
    if (filter === 'inactive') query = query.eq('active', false);
    if (search) query = query.ilike('username', `%${search}%`);
    const { data } = await query;
    setBans(data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [filter, search]);

  const handleCreate = async () => {
    if (!form.uuid || !form.username || !form.reason) return;
    setCreating(true);
    await supabase.from('bangt_bans').insert({
      uuid: form.uuid,
      username: form.username,
      reason: form.reason,
      ban_type: form.ban_type,
      server: form.server,
      banned_by: user?.email || 'WebPanel',
      expires_at: form.expires_at || null,
    });
    setShowCreate(false);
    setForm({ uuid: '', username: '', reason: '', ban_type: 'BAN', server: 'all', expires_at: '' });
    setCreating(false);
    load();
  };

  const handleUnban = async (id: number) => {
    await supabase.from('bangt_bans').update({ active: false }).eq('id', id);
    load();
  };

  const formatDate = (d: string) => new Date(d).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Ban className="h-6 w-6 text-destructive" /> Bans</h1>
          <p className="text-sm text-muted-foreground">Spieler-Bans verwalten</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition">
          <Plus className="h-4 w-4" /> Neuer Ban
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Spielername suchen…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-secondary border border-border rounded-md pl-9 pr-4 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition text-foreground placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex gap-1 bg-secondary rounded-lg p-1">
          {(['all', 'active', 'inactive'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${filter === f ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
              {f === 'all' ? 'Alle' : f === 'active' ? 'Aktiv' : 'Aufgehoben'}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-secondary">
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Spieler</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">UUID</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Grund</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Typ</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Datum</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Aktion</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-10 text-muted-foreground">Laden…</td></tr>
              ) : bans.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10 text-muted-foreground">Keine Bans gefunden</td></tr>
              ) : bans.map(ban => (
                <tr key={ban.id} className="border-t border-border hover:bg-muted/50 transition">
                  <td className="px-4 py-3 font-medium">{ban.username}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground max-w-[140px] truncate">{ban.uuid}</td>
                  <td className="px-4 py-3 text-muted-foreground max-w-[180px] truncate">{ban.reason}</td>
                  <td className="px-4 py-3">
                    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold uppercase bg-primary/15 text-primary">{ban.ban_type}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${ban.active ? 'bg-destructive/15 text-destructive' : 'bg-success/15 text-success'}`}>
                      {ban.active ? 'Aktiv' : 'Aufgehoben'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(ban.created_at)}</td>
                  <td className="px-4 py-3">
                    {ban.active && (
                      <button onClick={() => handleUnban(ban.id)} className="p-1.5 rounded-md text-destructive hover:bg-destructive/15 transition" title="Unban">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">Neuen Ban erstellen</h2>
              <button onClick={() => setShowCreate(false)} className="text-muted-foreground hover:text-foreground"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Spielername</label>
                  <input value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-primary transition text-foreground" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">UUID</label>
                  <input value={form.uuid} onChange={e => setForm({ ...form, uuid: e.target.value })} className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-primary transition text-foreground font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Grund</label>
                <textarea value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} rows={2} className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-primary transition text-foreground resize-none" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Typ</label>
                  <select value={form.ban_type} onChange={e => setForm({ ...form, ban_type: e.target.value })} className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-primary transition text-foreground">
                    <option value="BAN">BAN</option>
                    <option value="TEMPBAN">TEMPBAN</option>
                    <option value="IPBAN">IPBAN</option>
                    <option value="NETBAN">NETBAN</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Server</label>
                  <input value={form.server} onChange={e => setForm({ ...form, server: e.target.value })} className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-primary transition text-foreground" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Ablauf</label>
                  <input type="datetime-local" value={form.expires_at} onChange={e => setForm({ ...form, expires_at: e.target.value })} className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-primary transition text-foreground" />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm border border-border rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition">Abbrechen</button>
              <button onClick={handleCreate} disabled={creating} className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md font-medium hover:opacity-90 transition disabled:opacity-60">
                {creating ? 'Erstelle…' : 'Ban erstellen'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
