import { useEffect, useState } from 'react';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export default function App() {
  const [page, setPage] = useState(
    window.location.pathname === '/entries' ? 'entries' : 'form'
  );
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);

  function goTo(target) {
    const path = target === 'entries' ? '/entries' : '/';
    window.history.pushState({}, '', path);
    setPage(target);
  }

  async function loadEntries() {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/forms`);
      const data = await res.json();
      setEntries(data.items || []);
    } catch {
      setStatus('Failed to load entries');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const onPop = () =>
      setPage(window.location.pathname === '/entries' ? 'entries' : 'form');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (page === 'entries') loadEntries();
  }, [page]);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus('Sending...');
    try {
      const res = await fetch(`${API_BASE}/api/forms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setForm({ name: '', email: '', message: '' });
      setStatus('Saved!');
    } catch (err) {
      setStatus(err.message);
    }
  }

  return (
    <div className="wrap">
      <nav className="nav">
        <strong>Feedback Lab</strong>
        <div>
          <button
            className={page === 'form' ? 'active' : ''}
            onClick={() => goTo('form')}
          >
            Form
          </button>
          <button
            className={page === 'entries' ? 'active' : ''}
            onClick={() => goTo('entries')}
          >
            Entries
          </button>
        </div>
      </nav>

      {page === 'form' ? (
        <form onSubmit={handleSubmit} className="card">
          <h2>Send Feedback</h2>
          <input
            required
            minLength={2}
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <textarea
            required
            minLength={5}
            rows={4}
            placeholder="Message"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
          />
          <button type="submit">Submit</button>
          {status && <p>{status}</p>}
        </form>
      ) : (
        <div className="card">
          <div className="row">
            <h2>Entries</h2>
            <button onClick={loadEntries}>Refresh</button>
          </div>
          {loading && <p>Loading...</p>}
          {!loading && entries.length === 0 && <p>No entries yet.</p>}
          {entries.map((item) => (
            <div key={item._id} className="item">
              <strong>{item.name}</strong> ({item.email})
              <p>{item.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
