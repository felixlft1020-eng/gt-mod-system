import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Layout from '@/components/Layout';
import { AlertTriangle, Plus, Search, Trash2, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface WarnRecord {
  id: number;
  uuid: string;
  username: string;
  reason: string;
  warned_by: string;
  created_at: string;
}

export default function WarnsPage() {
  const { user } = useAuth();
  const [warns, setWarns] = useState<WarnRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ uuid: '', username: '', reason: '' });
  const [creating, setCreating] = useState(false);

  // Group warns by player
  const grouped = warns.reduce<Record<string, WarnRecord[]>>((acc, w) => {
    if (!acc[w.username]) acc[w.username] = [];
    acc[w.username].push(w);
    return acc;
  }, {});

  const load = async () => {
    setLoading(true);
    let query = supabase.from('bangt_warns').select('*').order('created_at', { ascending: false }).limit(200);
    if (search) query = query.ilike('username', `%${search}%`);
    const { data } = await query;
    setWarns(data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [search]);

  const handleCreate = async () => {
    if (!form.uuid || !form.username || !form.reason) return;
    setCreating(true);
    await supabase.from('bangt_warns').insert({
      uuid: form.uuid,
      username: form.username,
      reason: form.reason,
      warned_by: user?.email || 'WebPanel',
    });
    await supabase.from('bangt_audit').insert({
      action: 'WARN', target: form.username,
      performed_by: user?.email || 'WebPanel',
      reason: form.reason, server: 'WebPanel',
    });
    setShowCreate(false);
    setForm({ uuid: '', username: '', reason: '' });
    setCreating(false);
    load();
  };

  const handleDelete = async (id: number, username: string) => {
    await supabase.from('bangt_warns').delete().eq('id', id);
    await supabase.from('bangt_audit').insert({
      action: 'UNWARN', target: username,
      performed_by: user?.email || 'WebPanel',
      reason: '-', server: 'WebPanel',
    });
    load();
  };

  const formatDate = (d: string) => new Date(d).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });

  const warnCountColor = (count: number) =>
    count >= 3 ? 'bg-destructive/15 text-destructive' :
    count >= 2 ? 'bg-warning/15 text-warning' :
    'bg-primary/15 text-primary';

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><AlertTriangle className="h-6 w-6 text-warning" /> Verwarnungen</h1>
          <p className="text-sm text-muted-foreground">Verwarnungen verwalten</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition">
          <Plus className="h-4 w-4" /> Neue Verwarnung
        </button>
      </div>

      <div className="relative max-w-sm mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input type="text" placeholder="Spielername suchen…" value={search} onChange={e => setSearch(e.target.value)}
          className="w-full bg-secondary border border-border rounded-md pl-9 pr-4 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition text-foreground placeholder:text-muted-foreground" />
      </div>

      {loading ? (
        <div className="text-center py-10 text-muted-foreground">Laden…</div>
      ) : warns.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-10 text-center text-muted-foreground">Keine Verwarnungen gefunden</div>
      ) : (
        <div className="space-y-3">
          {Object.entries(grouped).map(([username, playerWarns]) => (
            <div key={username} className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3 bg-secondary border-b border-border">
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{username}</span>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${warnCountColor(playerWarns.length)}`}>
                    {playerWarns.length} Verwarnung{playerWarns.length !== 1 ? 'en' : ''}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground font-mono">{playerWarns[0]?.uuid}</span>
              </div>
              <div className="divide-y divide-border">
                {playerWarns.map((w, idx) => (
                  <div key={w.id} className="flex items-center gap-4 px-5 py-3 hover:bg-muted/30 transition">
                    <span className="text-xs font-bold text-muted-foreground w-5">#{idx + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{w.reason}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Von: {w.warned_by} · {formatDate(w.created_at)}</p>
                    </div>
                    <button onClick={() => handleDelete(w.id, w.username)}
                      className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition" title="Löschen">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">Neue Verwarnung erstellen</h2>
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
                <textarea value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} rows={3} className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-primary transition text-foreground resize-none" />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm border border-border rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition">Abbrechen</button>
              <button onClick={handleCreate} disabled={creating} className="px-4 py-2 text-sm bg-warning text-white rounded-md font-medium hover:opacity-90 transition disabled:opacity-60">
                {creating ? 'Erstelle…' : 'Verwarnung erstellen'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
