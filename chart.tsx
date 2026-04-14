import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Layout from '@/components/Layout';
import { Users } from 'lucide-react';

interface Admin {
  id: string;
  email: string;
  created_at: string;
  last_sign_in_at: string | null;
}

export default function AdminsPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // We'll show a placeholder since listing auth users requires admin API
    setLoading(false);
  }, []);

  const formatDate = (d: string | null) => d ? new Date(d).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2"><Users className="h-6 w-6 text-primary" /> Admins</h1>
        <p className="text-sm text-muted-foreground">Admin-Benutzer verwalten</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-8 text-center">
        <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <h2 className="text-lg font-semibold mb-2">Admin-Verwaltung</h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Admin-Benutzer werden über Lovable Cloud → Users verwaltet. Dort kannst du neue Benutzer einladen, Rollen zuweisen und Konten deaktivieren.
        </p>
      </div>
    </Layout>
  );
}
