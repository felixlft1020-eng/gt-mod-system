import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Layout from '@/components/Layout';
import { Ban, Users, AlertTriangle, Activity, Clock } from 'lucide-react';

interface Stats {
  totalBans: number;
  activeBans: number;
  totalMutes: number;
  totalWarns: number;
}

interface RecentBan {
  id: number;
  username: string;
  reason: string;
  banned_by: string;
  created_at: string;
  active: boolean;
  ban_type: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({ totalBans: 0, activeBans: 0, totalMutes: 0, totalWarns: 0 });
  const [recentBans, setRecentBans] = useState<RecentBan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [bansRes, activeBansRes, mutesRes, warnsRes, recentRes] = await Promise.all([
        supabase.from('bangt_bans').select('*', { count: 'exact', head: true }),
        supabase.from('bangt_bans').select('*', { count: 'exact', head: true }).eq('active', true),
        supabase.from('bangt_mutes').select('*', { count: 'exact', head: true }),
        supabase.from('bangt_warns').select('*', { count: 'exact', head: true }),
        supabase.from('bangt_bans').select('*').order('created_at', { ascending: false }).limit(10),
      ]);
      setStats({
        totalBans: bansRes.count || 0,
        activeBans: activeBansRes.count || 0,
        totalMutes: mutesRes.count || 0,
        totalWarns: warnsRes.count || 0,
      });
      setRecentBans(recentRes.data || []);
      setLoading(false);
    }
    load();
  }, []);

  const statCards = [
    { label: 'Aktive Bans',    value: stats.activeBans,  icon: Ban,           color: 'text-destructive', bg: 'bg-destructive/15' },
    { label: 'Gesamt Bans',    value: stats.totalBans,   icon: Activity,      color: 'text-warning',     bg: 'bg-warning/15'     },
    { label: 'Aktive Mutes',   value: stats.totalMutes,  icon: AlertTriangle, color: 'text-primary',     bg: 'bg-primary/15'     },
    { label: 'Verwarnungen',   value: stats.totalWarns,  icon: Users,         color: 'text-success',     bg: 'bg-success/15'     },
  ];

  const formatDate = (d: string) => new Date(d).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Übersicht aller Moderationsaktivitäten</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20 text-muted-foreground">Laden…</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {statCards.map(s => (
              <div key={s.label} className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
                <div className={`h-11 w-11 rounded-lg ${s.bg} flex items-center justify-center`}>
                  <s.icon className={`h-5 w-5 ${s.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <h2 className="font-semibold flex items-center gap-2"><Clock className="h-4 w-4 text-muted-foreground" /> Letzte Bans</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-secondary">
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Spieler</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Grund</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Von</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Typ</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Datum</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBans.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-10 text-muted-foreground">Keine Bans vorhanden</td></tr>
                  ) : recentBans.map(ban => (
                    <tr key={ban.id} className="border-t border-border hover:bg-muted/50 transition">
                      <td className="px-4 py-3 font-medium">{ban.username}</td>
                      <td className="px-4 py-3 text-muted-foreground max-w-[200px] truncate">{ban.reason}</td>
                      <td className="px-4 py-3 text-muted-foreground">{ban.banned_by}</td>
                      <td className="px-4 py-3">
                        <span className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold uppercase bg-primary/15 text-primary">{ban.ban_type}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${ban.active ? 'bg-destructive/15 text-destructive' : 'bg-success/15 text-success'}`}>
                          {ban.active ? 'Aktiv' : 'Aufgehoben'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(ban.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}
