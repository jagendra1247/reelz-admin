import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const api = axios.create({ baseURL: API });
api.interceptors.request.use(cfg => {
  const t = localStorage.getItem('adminToken');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

// ── Design tokens ─────────────────────────────────────────────────────────────
const C = {
  bg: '#040404', surface: '#0a0a0a', border: '#161616',
  border2: '#1e1e1e', red: '#FF2D55', text: '#fff',
  sub: '#555', sub2: '#888', green: '#10b981',
  blue: '#3b82f6', yellow: '#f59e0b', purple: '#8b5cf6',
};

const css = {
  wrap:   { display: 'flex', minHeight: '100vh', background: C.bg, color: C.text, fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif' },
  side:   { width: 230, background: C.surface, borderRight: `1px solid ${C.border}`, display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 100 },
  main:   { marginLeft: 230, flex: 1, padding: '36px 40px', minHeight: '100vh' },
  logo:   { padding: '22px 20px', borderBottom: `1px solid ${C.border}` },
  logoR:  { fontSize: 24, fontWeight: 900, color: C.red, letterSpacing: -1 },
  logoSub:{ fontSize: 11, color: C.sub, marginTop: 2 },
  nav:    { flex: 1, padding: '16px 0' },
  navItm: a => ({
    display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px',
    cursor: 'pointer', margin: '2px 8px', borderRadius: 10,
    background: a ? `${C.red}15` : 'transparent',
    color: a ? C.text : C.sub,
    fontWeight: a ? 600 : 400, fontSize: 14,
    borderLeft: `3px solid ${a ? C.red : 'transparent'}`,
    transition: 'all .15s',
  }),
  footer: { padding: 16, borderTop: `1px solid ${C.border}` },
  logoutB:{ width: '100%', padding: '9px 0', background: '#1a0005', border: `1px solid #3a001055`, borderRadius: 9, color: '#ff4466', fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  card:   { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: 24, marginBottom: 20 },
  h1:     { fontSize: 26, fontWeight: 800, marginBottom: 4, letterSpacing: -0.5 },
  sub:    { color: C.sub, fontSize: 14, marginBottom: 28 },
  h2:     { fontSize: 15, fontWeight: 700, marginBottom: 18, color: C.text },
  label:  { display: 'block', color: C.sub2, fontSize: 11, fontWeight: 700, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.8 },
  inp:    { width: '100%', padding: '10px 13px', background: '#0f0f0f', border: `1px solid ${C.border2}`, borderRadius: 10, color: C.text, fontSize: 14, outline: 'none', marginBottom: 14, boxSizing: 'border-box', transition: 'border .15s' },
  sel:    { width: '100%', padding: '10px 13px', background: '#0f0f0f', border: `1px solid ${C.border2}`, borderRadius: 10, color: C.text, fontSize: 14, outline: 'none', marginBottom: 14, boxSizing: 'border-box' },
  row2:   { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  btn:    (bg = C.red) => ({ padding: '10px 22px', background: bg, border: 'none', borderRadius: 10, color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }),
  btnSm:  (bg = '#1a1a1a') => ({ padding: '5px 12px', background: bg, border: 'none', borderRadius: 7, color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer' }),
  table:  { width: '100%', borderCollapse: 'collapse' },
  th:     { textAlign: 'left', padding: '10px 14px', color: C.sub, fontSize: 11, fontWeight: 600, borderBottom: `1px solid ${C.border}`, textTransform: 'uppercase', letterSpacing: 0.6 },
  td:     { padding: '13px 14px', borderBottom: `1px solid ${C.border}`, fontSize: 13, color: '#999', verticalAlign: 'middle' },
  badge:  c => ({ display: 'inline-block', padding: '3px 9px', borderRadius: 20, background: `${c}20`, color: c, fontSize: 11, fontWeight: 700 }),
  alert:  t => ({ padding: '12px 16px', borderRadius: 10, marginBottom: 16, background: t === 'ok' ? '#041a0e' : '#1a0404', border: `1px solid ${t === 'ok' ? '#0d4a25' : '#4a0d0d'}`, color: t === 'ok' ? '#4ade80' : '#f87171', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }),
  statGrid:{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 14, marginBottom: 28 },
  stat:   c => ({ background: C.surface, border: `1px solid ${c}30`, borderRadius: 14, padding: '18px 20px' }),
  statN:  c => ({ fontSize: 32, fontWeight: 900, color: c, letterSpacing: -1 }),
  statL:  { color: C.sub, fontSize: 12, marginTop: 4, fontWeight: 500 },
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const Icon = ({ n, size = 16, style = {} }) => {
  const icons = {
    home: '⊞', video: '▶', users: '👥', logout: '→',
    delete: '🗑', edit: '✏', check: '✓', x: '✕',
    add: '+', eye: '👁', heart: '♥', clock: '⏱',
  };
  return <span style={{ fontSize: size, ...style }}>{icons[n] || '•'}</span>;
};

const Alert = ({ msg }) => msg ? <div style={css.alert(msg.t)}><span>{msg.t === 'ok' ? '✓' : '✕'}</span>{msg.m}</div> : null;

// ── Login ─────────────────────────────────────────────────────────────────────
function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [pass,  setPass]  = useState('');
  const [err,   setErr]   = useState('');
  const [busy,  setBusy]  = useState(false);

  const submit = async e => {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      const r = await api.post('/auth/admin/login', { email, password: pass });
      localStorage.setItem('adminToken', r.data.token);
      onLogin(r.data.user);
    } catch (e) { setErr(e.response?.data?.message || 'Login failed'); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ ...css.card, width: 380, textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>🎬</div>
        <h1 style={{ color: C.red, fontSize: 26, marginBottom: 4, fontWeight: 900 }}>Reelz Admin</h1>
        <p style={{ color: C.sub, fontSize: 13, marginBottom: 28 }}>Sign in to manage your platform</p>
        {err && <div style={css.alert('err')}><span>✕</span>{err}</div>}
        <div style={{ textAlign: 'left' }}>
          <label style={css.label}>Email</label>
          <input style={css.inp} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@reelz.com" />
          <label style={css.label}>Password</label>
          <input style={css.inp} type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="••••••••" onKeyDown={e => e.key === 'Enter' && submit(e)} />
          <button style={{ ...css.btn(), width: '100%', justifyContent: 'center', padding: '13px 0', marginTop: 4, fontSize: 15 }} onClick={submit} disabled={busy}>
            {busy ? 'Signing in...' : 'Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard() {
  const [stats, setStats] = useState(null);
  useEffect(() => { api.get('/admin/stats').then(r => setStats(r.data)).catch(() => {}); }, []);

  const items = [
    { label: 'Total Videos',   value: stats?.totalVideos   || 0, color: C.red    },
    { label: 'Total Users',    value: stats?.totalUsers    || 0, color: C.blue   },
    { label: 'Total Likes',    value: stats?.totalLikes    || 0, color: '#f43f5e' },
    { label: 'Total Comments', value: stats?.totalComments || 0, color: C.purple },
  ];

  return (
    <div>
      <h1 style={css.h1}>Dashboard</h1>
      <p style={css.sub}>Welcome back — here's your platform overview</p>

      <div style={css.statGrid}>
        {items.map(s => (
          <div key={s.label} style={css.stat(s.color)}>
            <div style={css.statN(s.color)}>{(s.value || 0).toLocaleString()}</div>
            <div style={css.statL}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={css.card}>
        <h2 style={css.h2}>📡 Ad Revenue</h2>
        <p style={{ color: C.sub, fontSize: 14, lineHeight: 1.8 }}>
          Your app uses <strong style={{ color: '#fff' }}>Adsterra</strong> for monetization.<br />
          • <strong style={{ color: '#fff' }}>Banner Ad</strong> — shown at the bottom of the feed screen<br />
          • <strong style={{ color: '#fff' }}>Native Ad</strong> — shown as a full-screen card every 5 videos<br />
          • <strong style={{ color: '#fff' }}>Interstitial Ad</strong> — shown every 10 videos scrolled<br />
          Track revenue at <a href="https://adsterra.com" target="_blank" rel="noreferrer" style={{ color: C.red }}>adsterra.com → Publisher Dashboard</a>
        </p>
      </div>

      <div style={css.card}>
        <h2 style={css.h2}>⚙️ How to configure ads</h2>
        <p style={{ color: C.sub, fontSize: 14, lineHeight: 1.9 }}>
          1. Sign up at <a href="https://adsterra.com" target="_blank" rel="noreferrer" style={{ color: C.red }}>adsterra.com</a><br />
          2. Add your app → Create 3 zones: <code style={{ color: C.green, background: '#0a1a0a', padding: '2px 6px', borderRadius: 4 }}>Banner (320x50)</code>, <code style={{ color: C.green, background: '#0a1a0a', padding: '2px 6px', borderRadius: 4 }}>Interstitial</code>, <code style={{ color: C.green, background: '#0a1a0a', padding: '2px 6px', borderRadius: 4 }}>Native</code><br />
          3. Open <code style={{ color: C.yellow, background: '#1a1500', padding: '2px 6px', borderRadius: 4 }}>frontend/components/AdsterraBanner.js</code><br />
          4. Paste your 3 zone keys in the <code style={{ color: C.yellow, background: '#1a1500', padding: '2px 6px', borderRadius: 4 }}>ADSTERRA_KEYS</code> object<br />
          5. Rebuild the app
        </p>
      </div>
    </div>
  );
}

// ── Videos ─────────────────────────────────────────────────────────────────────
function Videos() {
  const [videos,  setVideos]  = useState([]);
  const [form,    setForm]    = useState({ title: '', description: '', videoUrl: '', thumbnailUrl: '' });
  const [msg,     setMsg]     = useState(null);
  const [busy,    setBusy]    = useState(false);
  const [loading, setLoading] = useState(true);
  const [editId,  setEditId]  = useState(null);

  const load = useCallback(() => {
    api.get('/admin/videos').then(r => setVideos(r.data.videos || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);
  useEffect(() => load(), [load]);

  const validateUrl = url => { try { new URL(url); return true; } catch { return false; } };

  const submit = async () => {
    if (!form.title.trim()) { setMsg({ t: 'err', m: 'Title is required' }); return; }
    if (!form.videoUrl.trim()) { setMsg({ t: 'err', m: 'Video URL is required' }); return; }
    if (!validateUrl(form.videoUrl.trim())) { setMsg({ t: 'err', m: 'Video URL must start with https://' }); return; }
    setBusy(true); setMsg(null);
    try {
      if (editId) {
        await api.patch(`/videos/${editId}`, form);
        setMsg({ t: 'ok', m: '✓ Video updated successfully!' });
        setEditId(null);
      } else {
        await api.post('/videos', form);
        setMsg({ t: 'ok', m: '✓ Video published successfully!' });
      }
      setForm({ title: '', description: '', videoUrl: '', thumbnailUrl: '' });
      load();
    } catch (e) { setMsg({ t: 'err', m: e.response?.data?.message || 'Failed' }); }
    finally { setBusy(false); }
  };

  const del = async id => {
    if (!window.confirm('Delete this video?')) return;
    try { await api.delete(`/videos/${id}`); load(); } catch {}
  };

  const startEdit = v => {
    setEditId(v._id);
    setForm({ title: v.title, description: v.description || '', videoUrl: v.videoUrl, thumbnailUrl: v.thumbnailUrl || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditId(null);
    setForm({ title: '', description: '', videoUrl: '', thumbnailUrl: '' });
  };

  return (
    <div>
      <h1 style={css.h1}>Videos</h1>
      <p style={css.sub}>Publish and manage video content</p>

      <div style={css.card}>
        <h2 style={css.h2}>{editId ? '✏️ Edit Video' : '🎬 Add New Video'}</h2>
        <Alert msg={msg} />

        <label style={css.label}>Video Title *</label>
        <input style={css.inp} value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Enter an engaging title..." />

        <label style={css.label}>Video URL * (direct .mp4 link)</label>
        <input style={css.inp} value={form.videoUrl} onChange={e => setForm(f => ({ ...f, videoUrl: e.target.value }))} placeholder="https://example.com/video.mp4" />

        <label style={css.label}>Thumbnail URL (optional)</label>
        <input style={css.inp} value={form.thumbnailUrl} onChange={e => setForm(f => ({ ...f, thumbnailUrl: e.target.value }))} placeholder="https://example.com/thumb.jpg" />

        <label style={css.label}>Description (optional)</label>
        <textarea style={{ ...css.inp, height: 80, resize: 'vertical' }} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Short description..." />

        <div style={{ display: 'flex', gap: 10 }}>
          <button style={css.btn()} onClick={submit} disabled={busy}>
            {busy ? '⏳ Saving...' : editId ? '💾 Save Changes' : '🚀 Publish Video'}
          </button>
          {editId && <button style={css.btn('#333')} onClick={cancelEdit}>Cancel</button>}
        </div>
      </div>

      <div style={css.card}>
        <h2 style={{ ...css.h2, marginBottom: 16 }}>Published Videos ({videos.length})</h2>
        {loading ? <p style={{ color: C.sub }}>Loading...</p> : videos.length === 0 ? (
          <p style={{ color: C.sub, textAlign: 'center', padding: '32px 0' }}>No videos published yet. Add your first video above!</p>
        ) : (
          <table style={css.table}>
            <thead>
              <tr>
                <th style={css.th}>Title</th>
                <th style={css.th}>Views</th>
                <th style={css.th}>Likes</th>
                <th style={css.th}>Published</th>
                <th style={css.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {videos.map(v => (
                <tr key={v._id}>
                  <td style={css.td}>
                    <div style={{ color: '#fff', fontWeight: 600, marginBottom: 3 }}>{v.title}</div>
                    <div style={{ color: C.sub, fontSize: 12, maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.videoUrl}</div>
                  </td>
                  <td style={css.td}><span style={css.badge(C.blue)}>{(v.views || 0).toLocaleString()}</span></td>
                  <td style={css.td}><span style={css.badge('#f43f5e')}>{(v.likesCount || 0).toLocaleString()}</span></td>
                  <td style={css.td}>{new Date(v.createdAt).toLocaleDateString()}</td>
                  <td style={css.td}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button style={css.btnSm(C.blue)} onClick={() => startEdit(v)}>Edit</button>
                      <button style={css.btnSm('#3a0000')} onClick={() => del(v._id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ── Users ─────────────────────────────────────────────────────────────────────
function Users() {
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');

  useEffect(() => {
    api.get('/admin/users').then(r => setUsers(r.data.users || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = users.filter(u =>
    u.username?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h1 style={css.h1}>Users</h1>
      <p style={css.sub}>View and manage your user base</p>

      <div style={css.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <h2 style={{ ...css.h2, marginBottom: 0 }}>All Users ({users.length})</h2>
          <input
            style={{ ...css.inp, marginBottom: 0, width: 220 }}
            placeholder="Search users..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {loading ? <p style={{ color: C.sub }}>Loading...</p> : filtered.length === 0 ? (
          <p style={{ color: C.sub, textAlign: 'center', padding: '32px 0' }}>No users found</p>
        ) : (
          <table style={css.table}>
            <thead>
              <tr>
                <th style={css.th}>User</th>
                <th style={css.th}>Email</th>
                <th style={css.th}>Auth</th>
                <th style={css.th}>Role</th>
                <th style={css.th}>Joined</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u._id}>
                  <td style={css.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 17, background: C.red, display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: 14, fontWeight: 800, color: '#fff', flexShrink: 0 }}>
                        {u.username?.[0]?.toUpperCase() || '?'}
                      </div>
                      <span style={{ color: '#fff', fontWeight: 600 }}>@{u.username}</span>
                    </div>
                  </td>
                  <td style={css.td}>{u.email}</td>
                  <td style={css.td}><span style={css.badge(u.isGoogleUser ? C.blue : C.green)}>{u.isGoogleUser ? 'Google' : 'Email'}</span></td>
                  <td style={css.td}><span style={css.badge(u.isAdmin ? C.red : C.sub2)}>{u.isAdmin ? 'Admin' : 'User'}</span></td>
                  <td style={css.td}>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [admin, setAdmin] = useState(() => {
    const t = localStorage.getItem('adminToken');
    return t ? { token: t } : null;
  });
  const [tab, setTab] = useState('dashboard');

  const logout = () => {
    localStorage.removeItem('adminToken');
    setAdmin(null);
  };

  if (!admin) return <Login onLogin={u => setAdmin(u)} />;

  const tabs = [
    { id: 'dashboard', label: 'Dashboard',  icon: '⊞' },
    { id: 'videos',    label: 'Videos',      icon: '▶' },
    { id: 'users',     label: 'Users',       icon: '👥' },
  ];

  return (
    <div style={css.wrap}>
      {/* Sidebar */}
      <nav style={css.side}>
        <div style={css.logo}>
          <div style={css.logoR}>Reelz</div>
          <div style={css.logoSub}>Admin Dashboard</div>
        </div>
        <div style={css.nav}>
          {tabs.map(t => (
            <div key={t.id} style={css.navItm(tab === t.id)} onClick={() => setTab(t.id)}>
              <span style={{ fontSize: 15 }}>{t.icon}</span>
              {t.label}
            </div>
          ))}
        </div>
        <div style={css.footer}>
          <button style={css.logoutB} onClick={logout}>← Log Out</button>
        </div>
      </nav>

      {/* Main */}
      <main style={css.main}>
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'videos'    && <Videos />}
        {tab === 'users'     && <Users />}
      </main>
    </div>
  );
}
