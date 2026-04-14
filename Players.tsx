import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Layout from '@/components/Layout';
import { VolumeX, Plus, Search, Trash2, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface MuteRecord {
  id: number;
  uuid: string;
  username: string;
  reason: string;
  muted_by: string;
  created_at: string;
  expires_at: string | null;
  active: boolean;
}

export default function MutesPage() {
  const { user } = useAuth();
  const [mutes, setMutes] = useState<MuteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('active');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ uuid: '', username: '', reason: '', expires_at: '' });
  const [creating, setCreating] = useState(false);

  const load = async () => {
    setLoading(true);
    let query = supabase.from('bangt_mutes').select('*').order('created_at', { ascending: false }).limit(100);
    if (filter === 'active') query = query.eq('active', true);
    if (filter === 'inactive') query = query.eq('active', false);
    if (search) query = query.ilike('username', `%${search}%`);
    const { data } = await query;
    setMutes(data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [filter, search]);

  const handleCreate = async () => {
    if (!form.uuid || !form.username || !form.reason) return;
    setCreating(true);
    await supabase.from('bangt_mutes').insert({
      uuid: form.uuid,
      username: form.username,
      reason: form.reason,
      muted_by: user?.email || 'WebPanel',
      expires_at: form.expires_at || null,
      active: true,
    });
    // Audit log
    await supabase.from('bangt_audit').insert({
      action: 'MUTE', target: form.username,
      performed_by: user?.email || 'WebPanel',
      reason: form.reason, server: 'WebPanel',
    });
    setShowCreate(false);
    setForm({ uuid: '', username: '', reason: '', expires_at: '' });
    setCreating(false);
    load();
  };

  const handleUnmute = async (id: number, username: string) => {
    await supabase.from('bangt_mutes').update({ active: false }).eq('id', id);
    await supabase.from('bangt_audit').insert({
      action: 'UNMUTE', target: username,
      performed_by: user?.email || 'WebPanel',
      reason: '-', server: 'WebPanel',
    });
    load();
  };

  const formatDate = (d: string) => new Date(d).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><VolumeX className="h-6 w-6 text-warning" /> Mutes</h1>
          <p className="text-sm text-muted-foreground">Stummschaltungen verwalten</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition">
          <Plus className="h-4 w-4" /> Neuer Mute
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input type="text" placeholder="Spielername suchen…" value={search} onChange={e => setSearch(e.target.value)}
            className="w-full bg-secondary border border-border rounded-md pl-9 pr-4 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition text-foreground placeholder:text-muted-foreground" />
        </div>
        <div className="flex gap-1 bg-secondary rounded-lg p-1">
          {(['all', 'active', 'inactive'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${filter === f ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
              {f === 'all' ? 'Alle' : f === 'active' ? 'Aktiv' : 'Aufgehoben'}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-secondary">
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Spieler</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">UUID</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Grund</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Von</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Läuft ab</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Datum</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Aktion</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="text-center py-10 text-muted-foreground">Laden…</td></tr>
              ) : mutes.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-10 text-muted-foreground">Keine Mutes gefunden</td></tr>
              ) : mutes.map(m => (
                <tr key={m.id} className="border-t border-border hover:bg-muted/50 transition">
                  <td className="px-4 py-3 font-medium">{m.username}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground max-w-[140px] truncate">{m.uuid}</td>
                  <td className="px-4 py-3 text-muted-foreground max-w-[180px] truncate">{m.reason}</td>
                  <td className="px-4 py-3 text-muted-foreground">{m.muted_by}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${m.active ? 'bg-warning/15 text-warning' : 'bg-success/15 text-success'}`}>
                      {m.active ? 'Aktiv' : 'Aufgehoben'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{m.expires_at ? formatDate(m.expires_at) : <span className="text-muted-foreground/60">Permanent</span>}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(m.created_at)}</td>
                  <td className="px-4 py-3">
                    {m.active && (
                      <button onClick={() => handleUnmute(m.id, m.username)} className="p-1.5 rounded-md text-success hover:bg-success/15 transition" title="Unmute">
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

      {showCreate && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">Neuen Mute erstellen</h2>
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
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Ablaufzeit (leer = permanent)</label>
                <input type="datetime-local" value={form.expires_at} onChange={e => setForm({ ...form, expires_at: e.target.value })} className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-primary transition text-foreground" />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm border border-border rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition">Abbrechen</button>
              <button onClick={handleCreate} disabled={creating} className="px-4 py-2 text-sm bg-warning text-white rounded-md font-medium hover:opacity-90 transition disabled:opacity-60">
                {creating ? 'Erstelle…' : 'Mute erstellen'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
