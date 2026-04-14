import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Layout from '@/components/Layout';
import { Users, Shield, Ban, VolumeX, AlertTriangle, RefreshCw } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface PlayerStats {
  username: string;
  uuid: string | null;
  bans: number;
  activeBan: boolean;
  mutes: number;
  activeMute: boolean;
  warns: number;
  lastSeen: string | null;
}

export default function PlayersPage() {
  const { user } = useAuth();
  const [players, setPlayers] = useState<PlayerStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [quickBanTarget, setQuickBanTarget] = useState<PlayerStats | null>(null);
  const [quickBanReason, setQuickBanReason] = useState('');
  const [quickBanType, setQuickBanType] = useState('BAN');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);

    // Aggregate player data from bans, mutes, warns
    const [bansRes, mutesRes, warnsRes, auditRes] = await Promise.all([
      supabase.from('bangt_bans').select('uuid, username, active'),
      supabase.from('bangt_mutes').select('uuid, username, active'),
      supabase.from('bangt_warns').select('uuid, username'),
      supabase.from('bangt_audit').select('target, created_at').order('created_at', { ascending: false }).limit(500),
    ]);

    // Build player map
    const playerMap = new Map<string, PlayerStats>();

    const ensure = (username: string, uuid: string | null) => {
      const key = username.toLowerCase();
      if (!playerMap.has(key)) {
        playerMap.set(key, { username, uuid, bans: 0, activeBan: false, mutes: 0, activeMute: false, warns: 0, lastSeen: null });
      }
      const p = playerMap.get(key)!;
      if (uuid && !p.uuid) p.uuid = uuid;
      return p;
    };

    for (const b of bansRes.data || []) {
      const p = ensure(b.username, b.uuid);
      p.bans++;
      if (b.active) p.activeBan = true;
    }
    for (const m of mutesRes.data || []) {
      const p = ensure(m.username, m.uuid);
      p.mutes++;
      if (m.active) p.activeMute = true;
    }
    for (const w of warnsRes.data || []) {
      const p = ensure(w.username, w.uuid);
      p.warns++;
    }
    // Last seen from audit
    for (const a of auditRes.data || []) {
      const key = (a.target || '').toLowerCase();
      if (playerMap.has(key) && !playerMap.get(key)!.lastSeen) {
        playerMap.get(key)!.lastSeen = a.created_at;
      }
    }

    let all = Array.from(playerMap.values())
      .sort((a, b) => (b.bans + b.mutes + b.warns) - (a.bans + a.mutes + a.warns));

    if (search) {
      all = all.filter(p => p.username.toLowerCase().includes(search.toLowerCase()));
    }

    setPlayers(all);
    setLoading(false);
  };

  useEffect(() => { load(); }, [search]);

  const handleQuickBan = async () => {
    if (!quickBanTarget || !quickBanReason) return;
    setSubmitting(true);
    await supabase.from('bangt_bans').insert({
      uuid: quickBanTarget.uuid || '00000000-0000-0000-0000-000000000000',
      username: quickBanTarget.username,
      reason: quickBanReason,
      ban_type: quickBanType,
      banned_by: user?.email || 'WebPanel',
      server: 'all',
      active: true,
    });
    await supabase.from('bangt_audit').insert({
      action: quickBanType, target: quickBanTarget.username,
      performed_by: user?.email || 'WebPanel',
      reason: quickBanReason, server: 'WebPanel',
    });
    setQuickBanTarget(null);
    setQuickBanReason('');
    setSubmitting(false);
    load();
  };

  const formatDate = (d: string | null) =>
    d ? new Date(d).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '—';

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Users className="h-6 w-6 text-primary" /> Spieler</h1>
          <p className="text-sm text-muted-foreground">Alle bekannten Spieler und ihre Strafhistorie</p>
        </div>
        <button onClick={load} className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition">
          <RefreshCw className="h-4 w-4" /> Aktualisieren
        </button>
      </div>

      <div className="relative max-w-sm mb-4">
        <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input type="text" placeholder="Spieler suchen…" value={search} onChange={e => setSearch(e.target.value)}
          className="w-full bg-secondary border border-border rounded-md pl-9 pr-4 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition text-foreground placeholder:text-muted-foreground" />
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-secondary">
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Spieler</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Bans</th>
                <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Mutes</th>
                <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Warns</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Zuletzt</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Aktion</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-10 text-muted-foreground">Laden…</td></tr>
              ) : players.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10 text-muted-foreground">Keine Spieler gefunden</td></tr>
              ) : players.map(p => (
                <tr key={p.username} className="border-t border-border hover:bg-muted/50 transition">
                  <td className="px-4 py-3">
                    <div className="font-medium">{p.username}</div>
                    {p.uuid && <div className="text-xs text-muted-foreground font-mono truncate max-w-[160px]">{p.uuid}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 flex-wrap">
                      {p.activeBan && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-destructive/15 text-destructive"><Ban className="h-3 w-3" /> Gebannt</span>}
                      {p.activeMute && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-warning/15 text-warning"><VolumeX className="h-3 w-3" /> Gemutet</span>}
                      {!p.activeBan && !p.activeMute && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-success/15 text-success"><Shield className="h-3 w-3" /> Sauber</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`font-bold ${p.bans > 0 ? 'text-destructive' : 'text-muted-foreground'}`}>{p.bans}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`font-bold ${p.mutes > 0 ? 'text-warning' : 'text-muted-foreground'}`}>{p.mutes}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`font-bold flex items-center justify-center gap-1 ${p.warns > 0 ? 'text-orange-400' : 'text-muted-foreground'}`}>
                      {p.warns > 0 && <AlertTriangle className="h-3 w-3" />}{p.warns}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(p.lastSeen)}</td>
                  <td className="px-4 py-3">
                    {!p.activeBan && (
                      <button onClick={() => setQuickBanTarget(p)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-destructive/15 text-destructive hover:bg-destructive/25 transition">
                        <Ban className="h-3 w-3" /> Bannen
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Ban Modal */}
      {quickBanTarget && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">Spieler bannen: {quickBanTarget.username}</h2>
            </div>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Ban-Typ</label>
                <select value={quickBanType} onChange={e => setQuickBanType(e.target.value)}
                  className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-primary transition text-foreground">
                  <option value="BAN">Permanent</option>
                  <option value="TEMPBAN">Temporär</option>
                  <option value="NETBAN">Netz-Ban</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Grund *</label>
                <textarea value={quickBanReason} onChange={e => setQuickBanReason(e.target.value)} rows={3}
                  className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-primary transition text-foreground resize-none"
                  placeholder="Grund für den Ban…" />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setQuickBanTarget(null)} className="px-4 py-2 text-sm border border-border rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition">Abbrechen</button>
              <button onClick={handleQuickBan} disabled={!quickBanReason || submitting}
                className="px-4 py-2 text-sm bg-destructive text-white rounded-md font-medium hover:opacity-90 transition disabled:opacity-60">
                {submitting ? 'Bannend…' : 'Bannen'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
