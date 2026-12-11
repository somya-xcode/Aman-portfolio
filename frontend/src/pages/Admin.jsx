import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { initialContent } from '@aman/content/portfolio';
import { usePortfolio } from '../hooks/usePortfolio';
import './admin.css';

const groups = Object.keys(initialContent);
const examples = {
  projects: {
    slug: 'new-project',
    title: 'Untitled project',
    category: 'web-development',
    summary: 'Replace with a verified project description.',
    order: 10,
    technologies: [],
    image: '',
    imageAlt: '',
    liveUrl: '',
    githubUrl: '',
    caseStudyUrl: '',
    placeholder: true,
    featured: false,
    caseStudy: [],
  },
  skills: { slug: 'new-skill', name: 'New skill', level: null, tools: [], order: 10 },
  experiences: {
    ...initialContent.experiences.find((entry) => entry.placeholder),
    kind: 'Education',
    slug: 'new-chapter',
    order: 10,
  },
};
const serialize = (record) => JSON.stringify(record, null, 2);

export default function Admin() {
  const content = usePortfolio();
  const [token, setToken] = useState(''),
    [authorized, setAuthorized] = useState(false);
  const [group, setGroup] = useState('projects'),
    [slug, setSlug] = useState(''),
    [editor, setEditor] = useState('');
  const [note, setNote] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [confirm, setConfirm] = useState(false);
  const load = (collection, record) => {
    setGroup(collection);
    setSlug(record?.slug || '');
    setEditor(serialize(record || examples[collection]));
    setError('');
    setNote('');
    setConfirm(false);
  };
  const request = async (path, method, record) => {
    const response = await fetch(`/api/${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: record ? JSON.stringify(record) : undefined,
    });
    const payload = await response.json();
    if (!response.ok) {
      if (response.status === 401) setAuthorized(false);
      const fields = Object.entries(payload.error?.fields || {})
        .map(([k, v]) => `${k}: ${v}`)
        .join(' · ');
      throw new Error(fields || payload.error?.message || 'The request failed.');
    }
    return payload.data;
  };
  const login = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await request('admin/session', 'POST');
      const latest = await content.refresh();
      load('projects', latest.projects[0]);
      setAuthorized(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  const write = async (remove) => {
    setBusy(true);
    setError('');
    setNote('');
    try {
      const record = remove ? null : JSON.parse(editor);
      await request(
        slug ? `${group}/${slug}` : group,
        remove ? 'DELETE' : slug ? 'PUT' : 'POST',
        record
      );
      const latest = await content.refresh();
      load(
        group,
        remove ? latest[group][0] : latest[group].find((item) => item.slug === record.slug)
      );
      setNote(remove ? 'Record deleted.' : 'Record saved. The public catalogue is up to date.');
    } catch (err) {
      setError(
        err instanceof SyntaxError ? 'Check the JSON formatting before saving.' : err.message
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="wrap admin-page">
      <Link to="/" className="back-link mono">
        <ArrowLeft size={14} />
        Back to home
      </Link>
      <div className="intro-stack">
        <span className="eyebrow">Private / Studio management</span>
        <h1 className="display">
          Content <em>desk.</em>
        </h1>
      </div>
      {!authorized ? (
        <form onSubmit={login} className="admin-login">
          <label htmlFor="token">Administrator token</label>
          <input
            type="password"
            id="token"
            autoComplete="off"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
          <button className="button primary" disabled={busy}>
            Unlock desk
          </button>
        </form>
      ) : (
        <>
          <div className="admin-bar">
            <div className="filter-list">
              {groups.map((item) => (
                <button
                  key={item}
                  disabled={busy}
                  aria-pressed={group === item}
                  className={group === item ? 'selected' : ''}
                  onClick={() => load(item, content[item][0])}
                >
                  {item}
                </button>
              ))}
            </div>
            <button
              className="text-link"
              disabled={busy}
              onClick={() => {
                setToken('');
                setAuthorized(false);
                setNote('');
                setError('');
              }}
            >
              Lock desk
            </button>
          </div>
          <label htmlFor="record">{group} record</label>
          <select
            id="record"
            value={slug}
            disabled={busy}
            onChange={(e) =>
              load(
                group,
                content[group].find((item) => item.slug === e.target.value)
              )
            }
          >
            <option value="">+ New record</option>
            {content[group].map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.title || item.name || item.role || item.kind}
              </option>
            ))}
          </select>
          <label htmlFor="record-json">Editable record (JSON)</label>
          <p>
            Keep the slug when editing. Leave unconfirmed ratings null and unpublished links empty.
          </p>
          <textarea
            id="record-json"
            value={editor}
            spellCheck="false"
            disabled={busy}
            onChange={(e) => {
              setEditor(e.target.value);
              setConfirm(false);
            }}
          />
          <div className="actions">
            <button className="button primary" disabled={busy} onClick={() => write(false)}>
              Save record
            </button>
            {slug && (
              <button className="button" disabled={busy} onClick={() => setConfirm(true)}>
                Delete record
              </button>
            )}
          </div>
          {confirm && (
            <div className="delete-check">
              <p>Delete “{slug}” from the public archive?</p>
              <button className="button" disabled={busy} onClick={() => write(true)}>
                Confirm deletion
              </button>
              <button className="text-link" onClick={() => setConfirm(false)}>
                Keep record
              </button>
            </div>
          )}
        </>
      )}
      {error && (
        <p className="error-note" role="alert">
          {error}
        </p>
      )}
      {note && <p role="status">{note}</p>}
    </div>
  );
}
