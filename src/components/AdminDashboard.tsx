'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { PORTFOLIO_CATEGORIES } from '@/types/projects';

type Tab = 'services' | 'projects' | 'articles' | 'industries' | 'team_members' | 'faqs' | 'site_settings' | 'media';

interface Stats {
  services: number;
  deliverables: number;
  projects: { total: number; published: number; draft: number };
  articles: { total: number; published: number };
  industries: number;
  teamMembers: number;
  faqs: number;
  media: number;
}

interface CloudinaryStatus {
  configured: boolean;
  missingVars: string[];
}

type DocRecord = { _id: string; [key: string]: unknown };

const TABS: { id: Tab; label: string }[] = [
  { id: 'projects', label: 'Projects' },
  { id: 'services', label: 'Services' },
  { id: 'articles', label: 'Journal' },
  { id: 'industries', label: 'Industries' },
  { id: 'team_members', label: 'Team' },
  { id: 'faqs', label: 'FAQs' },
  { id: 'site_settings', label: 'Settings' },
  { id: 'media', label: 'Media' },
];

export function AdminDashboard({ admin }: { admin: { name: string; email: string; role: string } }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('projects');
  const [stats, setStats] = useState<Stats | null>(null);
  const [cloudinary, setCloudinary] = useState<CloudinaryStatus | null>(null);
  const [records, setRecords] = useState<DocRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Quick create form state
  const [newTitle, setNewTitle] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newCategory, setNewCategory] = useState<string>(PORTFOLIO_CATEGORIES[0]);
  const [selectedMediaId, setSelectedMediaId] = useState('');
  const [mediaAssets, setMediaAssets] = useState<DocRecord[]>([]);

  // Media upload state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadAlt, setUploadAlt] = useState('');
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploading, setUploading] = useState(false);

  const loadMediaAssets = useCallback(async () => {
    const res = await fetch('/api/admin/media');
    if (res.ok) {
      const json = (await res.json()) as { ok?: boolean; data?: DocRecord[] };
      if (json.ok) setMediaAssets(json.data ?? []);
    }
  }, []);

  async function handleUploadMedia(event: FormEvent) {
    event.preventDefault();
    if (!uploadFile) {
      setError('Select an image file first.');
      return;
    }
    setUploading(true);
    setError('');
    setMessage('');
    try {
      const form = new FormData();
      form.append('file', uploadFile);
      form.append('alt', uploadAlt);
      form.append('caption', uploadCaption);
      const res = await fetch('/api/admin/media/upload', { method: 'POST', body: form });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Upload failed.');
        return;
      }
      setUploadFile(null);
      setUploadAlt('');
      setUploadCaption('');
      setMessage('Image uploaded to Cloudinary and saved in MongoDB.');
      await Promise.all([loadCollection('media'), loadMediaAssets(), loadStats()]);
    } finally {
      setUploading(false);
    }
  }

  // Edit form state for services & site_settings
  const [editingRecord, setEditingRecord] = useState<DocRecord | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editHeading, setEditHeading] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editDeliverables, setEditDeliverables] = useState('');
  const [editTagline, setEditTagline] = useState('');
  const [editDescriptor, setEditDescriptor] = useState('');
  const [editLocation, setEditLocation] = useState('');

  function openEditor(record: DocRecord) {
    setEditingRecord(record);
    setError('');
    setMessage('');
    if (tab === 'services') {
      setEditTitle(String(record.title ?? ''));
      setEditHeading(String(record.heading ?? ''));
      setEditDescription(String(record.description ?? ''));
      setEditDeliverables(Array.isArray(record.deliverables) ? record.deliverables.map(String).join('\n') : '');
    } else if (tab === 'site_settings') {
      setEditTitle(String(record.name ?? ''));
      setEditTagline(String(record.tagline ?? ''));
      setEditDescriptor(String(record.descriptor ?? ''));
      setEditLocation(String(record.location ?? ''));
    }
  }

  async function handleSaveEdit(event: FormEvent) {
    event.preventDefault();
    if (!editingRecord) return;
    setError('');
    setMessage('');
    const payload = tab === 'services'
      ? {
          title: editTitle,
          heading: editHeading,
          description: editDescription,
          deliverables: editDeliverables.split(/\r?\n/).map((line) => line.trim()).filter(Boolean),
        }
      : {
          name: editTitle,
          tagline: editTagline,
          descriptor: editDescriptor,
          location: editLocation,
        };
    const res = await fetch(`/api/admin/${tab}/${editingRecord._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !json.ok) {
      setError(json.error || 'Update failed.');
      return;
    }
    setEditingRecord(null);
    setMessage('Changes saved to MongoDB.');
    await Promise.all([loadCollection(tab), loadStats()]);
  }

  const loadStats = useCallback(async () => {
    const res = await fetch('/api/admin/stats');
    if (res.status === 401) {
      router.push('/admin/login');
      return;
    }
    const json = (await res.json()) as { ok?: boolean; stats?: Stats; cloudinary?: CloudinaryStatus };
    if (json.ok && json.stats) setStats(json.stats);
    if (json.cloudinary) setCloudinary(json.cloudinary);
  }, [router]);

  const loadCollection = useCallback(async (target: Tab) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/${target}`);
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      const json = (await res.json()) as { ok?: boolean; data?: DocRecord[]; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Failed to load data.');
        setRecords([]);
      } else {
        setRecords(json.data ?? []);
      }
    } catch {
      setError('Network error loading collection.');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const [statsRes, mediaRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/admin/media'),
      ]);
      if (cancelled) return;
      if (statsRes.status === 401) {
        router.push('/admin/login');
        return;
      }
      const json = (await statsRes.json()) as { ok?: boolean; stats?: Stats; cloudinary?: CloudinaryStatus };
      if (!cancelled && json.ok && json.stats) setStats(json.stats);
      if (!cancelled && json.cloudinary) setCloudinary(json.cloudinary);
      if (!cancelled && mediaRes.ok) {
        const mJson = (await mediaRes.json()) as { ok?: boolean; data?: DocRecord[] };
        if (mJson.ok) setMediaAssets(mJson.data ?? []);
      }
    })();
    return () => { cancelled = true; };
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await fetch(`/api/admin/${tab}`);
      if (cancelled) return;
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      const json = (await res.json()) as { ok?: boolean; data?: DocRecord[]; error?: string };
      if (!cancelled) {
        if (!res.ok || !json.ok) {
          setError(json.error || 'Failed to load data.');
          setRecords([]);
        } else {
          setRecords(json.data ?? []);
        }
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [tab, router]);

  async function toggleStatus(record: DocRecord) {
    const current = record.publicationStatus === 'published' ? 'published' : 'draft';
    const next = current === 'published' ? 'draft' : 'published';
    setError('');
    setMessage('');
    const res = await fetch(`/api/admin/${tab}/${record._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ publicationStatus: next }),
    });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !json.ok) {
      setError(json.error || 'Status update failed.');
      return;
    }
    setMessage(`Updated status to ${next}.`);
    await Promise.all([loadCollection(tab), loadStats()]);
  }

  async function handleDelete(record: DocRecord) {
    if (!window.confirm('Delete this record from MongoDB? This cannot be undone.')) return;
    setError('');
    setMessage('');
    const res = await fetch(`/api/admin/${tab}/${record._id}`, { method: 'DELETE' });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !json.ok) {
      setError(json.error || 'Delete failed.');
      return;
    }
    setMessage('Record deleted.');
    await Promise.all([loadCollection(tab), loadStats()]);
  }

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    setError('');
    setMessage('');
    let payload: Record<string, unknown> = {};
    const selectedMedia = mediaAssets.find((item) => item._id === selectedMediaId);
    const mediaUrl = selectedMedia ? String(selectedMedia.secureUrl || selectedMedia.url || '') : '';
    const mediaPublicId = selectedMedia?.publicId ? String(selectedMedia.publicId) : undefined;
    const mediaAlt = selectedMedia ? String(selectedMedia.alt || newTitle) : newTitle;

    if (tab === 'projects') {
      payload = {
        title: newTitle,
        slug: newSlug,
        shortDescription: newSummary,
        categories: [newCategory],
        publicationStatus: 'draft',
        ...(mediaUrl ? { gallery: [{ id: 'cover-media', src: mediaUrl, alt: mediaAlt, caption: mediaAlt, aspect: 'wide', tone: 'buttermilk', ...(mediaPublicId ? { cloudinaryPublicId: mediaPublicId } : {}) }] } : {}),
      };
    } else if (tab === 'articles') {
      payload = {
        title: newTitle,
        slug: newSlug,
        excerpt: newSummary,
        body: newBody,
        publicationStatus: 'draft',
        ...(mediaUrl ? { coverImage: { url: mediaUrl, alt: mediaAlt, ...(mediaPublicId ? { cloudinaryPublicId: mediaPublicId } : {}) } } : {}),
      };
    } else if (tab === 'faqs') {
      payload = {
        question: newTitle,
        answer: newSummary,
        publicationStatus: 'draft',
      };
    } else if (tab === 'team_members') {
      payload = {
        name: newTitle,
        role: newSummary,
        departmentId: newSlug || 'branding-creative-design',
        publicationStatus: 'draft',
        ...(mediaUrl ? { portraitUrl: mediaUrl, ...(mediaPublicId ? { cloudinaryPublicId: mediaPublicId } : {}) } : {}),
      };
    }
    const res = await fetch(`/api/admin/${tab}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !json.ok) {
      setError(json.error || 'Create failed.');
      return;
    }
    setNewTitle('');
    setNewSlug('');
    setNewSummary('');
    setNewBody('');
    setSelectedMediaId('');
    setMessage('Draft record created in MongoDB.');
    await Promise.all([loadCollection(tab), loadStats()]);
  }

  async function handleLogout() {
    await fetch('/api/admin/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  const canCreate = tab === 'projects' || tab === 'articles' || tab === 'faqs' || tab === 'team_members';
  const canDelete = tab !== 'services' && tab !== 'site_settings';

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div>
          <p className="eyebrow">Salt Story Studio · CMS</p>
          <h1 className="editorial">Studio Console</h1>
        </div>
        <div className="admin-header__actions">
          <span>{admin.name} ({admin.role})</span>
          <button type="button" className="button" onClick={handleLogout}>Sign out</button>
        </div>
      </header>

      {stats && (
        <section className="admin-stats" aria-label="Database counts">
          <div><span>Services</span><strong>{stats.services}</strong><small>{stats.deliverables} deliverables</small></div>
          <div><span>Projects</span><strong>{stats.projects.total}</strong><small>{stats.projects.published} live / {stats.projects.draft} draft</small></div>
          <div><span>Articles</span><strong>{stats.articles.total}</strong><small>{stats.articles.published} published</small></div>
          <div><span>Industries</span><strong>{stats.industries}</strong><small>registered</small></div>
          <div><span>Team / FAQs</span><strong>{stats.teamMembers} / {stats.faqs}</strong><small>records</small></div>
          <div><span>Media</span><strong>{stats.media}</strong><small>{cloudinary?.configured ? 'Cloudinary ready' : 'Cloudinary unset'}</small></div>
        </section>
      )}

      <nav className="admin-tabs" aria-label="CMS sections">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={tab === item.id ? 'is-active' : undefined}
            aria-pressed={tab === item.id}
            onClick={() => {
              setTab(item.id);
              setEditingRecord(null);
              setMessage('');
              setError('');
              setLoading(true);
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {error && <p className="admin-error" role="alert">{error}</p>}
      {message && <p className="admin-success" role="status">{message}</p>}

      {tab === 'media' && cloudinary && !cloudinary.configured && (
        <div className="admin-alert" role="note">
          <strong>Cloudinary uploads disabled:</strong> Configure server-only variables <code>{cloudinary.missingVars.join(', ')}</code> in your environment to enable authenticated uploads.
        </div>
      )}

      {tab === 'media' && cloudinary?.configured && (
        <form className="admin-create" onSubmit={handleUploadMedia} aria-label="Upload image to Cloudinary">
          <h2>Upload image (Cloudinary)</h2>
          <div className="admin-create__grid">
            <label className="admin-field">
              <span>Image file (JPEG, PNG, WebP, AVIF · max 5 MB)</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                required
                onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
              />
            </label>
            <label className="admin-field">
              <span>Alternative text (accessible)</span>
              <input required value={uploadAlt} onChange={(e) => setUploadAlt(e.target.value)} placeholder="Describe the image" />
            </label>
            <label className="admin-field admin-field--full">
              <span>Caption (optional)</span>
              <input value={uploadCaption} onChange={(e) => setUploadCaption(e.target.value)} />
            </label>
          </div>
          <button type="submit" className="button button--solid" disabled={uploading}>
            {uploading ? 'Uploading…' : 'Upload to Cloudinary'}
          </button>
        </form>
      )}

      {canCreate && (
        <form className="admin-create" onSubmit={handleCreate}>
          <h2>New {tab.replace('_', ' ')} draft</h2>
          <div className="admin-create__grid">
            <label className="admin-field">
              <span>{tab === 'faqs' ? 'Question' : tab === 'team_members' ? 'Name' : 'Title'}</span>
              <input required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
            </label>
            {tab !== 'faqs' && (
              <label className="admin-field">
                <span>{tab === 'team_members' ? 'Department ID' : 'Slug (lowercase-hyphens)'}</span>
                <input required={tab !== 'team_members'} value={newSlug} onChange={(e) => setNewSlug(e.target.value)} />
              </label>
            )}
            <label className="admin-field">
              <span>{tab === 'faqs' ? 'Answer' : tab === 'team_members' ? 'Role' : 'Short description / excerpt'}</span>
              <input required value={newSummary} onChange={(e) => setNewSummary(e.target.value)} />
            </label>
            {tab === 'projects' && (
              <label className="admin-field">
                <span>Primary category</span>
                <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
                  {PORTFOLIO_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </label>
            )}
            {(tab === 'projects' || tab === 'articles' || tab === 'team_members') && (
              <label className="admin-field">
                <span>Attach media asset (optional)</span>
                <select value={selectedMediaId} onChange={(e) => setSelectedMediaId(e.target.value)}>
                  <option value="">None</option>
                  {mediaAssets.map((asset) => (
                    <option key={asset._id} value={asset._id}>
                      {String(asset.alt || asset.mediaId || 'Asset')} ({String(asset.source || 'local')})
                    </option>
                  ))}
                </select>
              </label>
            )}
            {tab === 'articles' && (
              <label className="admin-field admin-field--full">
                <span>Article body</span>
                <textarea required rows={4} value={newBody} onChange={(e) => setNewBody(e.target.value)} />
              </label>
            )}
          </div>
          <button type="submit" className="button button--solid">Create draft</button>
        </form>
      )}

      {editingRecord && (tab === 'services' || tab === 'site_settings') && (
        <form className="admin-create" onSubmit={handleSaveEdit} aria-label={`Edit ${tab}`}>
          <h2>Edit {tab === 'services' ? String(editingRecord.title ?? 'service') : 'site settings'}</h2>
          <div className="admin-create__grid">
            <label className="admin-field">
              <span>{tab === 'services' ? 'Service title' : 'Studio name'}</span>
              <input required value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
            </label>
            {tab === 'services' ? (
              <>
                <label className="admin-field">
                  <span>Section heading</span>
                  <input required value={editHeading} onChange={(e) => setEditHeading(e.target.value)} />
                </label>
                <label className="admin-field admin-field--full">
                  <span>Short description</span>
                  <textarea required rows={2} value={editDescription} onChange={(e) => setEditDescription(e.target.value)} />
                </label>
                <label className="admin-field admin-field--full">
                  <span>Deliverables (one per line)</span>
                  <textarea required rows={8} value={editDeliverables} onChange={(e) => setEditDeliverables(e.target.value)} />
                </label>
              </>
            ) : (
              <>
                <label className="admin-field">
                  <span>Primary tagline</span>
                  <input required value={editTagline} onChange={(e) => setEditTagline(e.target.value)} />
                </label>
                <label className="admin-field">
                  <span>Secondary descriptor</span>
                  <input required value={editDescriptor} onChange={(e) => setEditDescriptor(e.target.value)} />
                </label>
                <label className="admin-field">
                  <span>Location</span>
                  <input required value={editLocation} onChange={(e) => setEditLocation(e.target.value)} />
                </label>
              </>
            )}
          </div>
          <div className="admin-table__actions">
            <button type="submit" className="button button--solid">Save changes</button>
            <button type="button" className="button" onClick={() => setEditingRecord(null)}>Cancel</button>
          </div>
        </form>
      )}

      <section className="admin-table-wrap" aria-live="polite">
        {loading ? (
          <p>Loading records…</p>
        ) : records.length === 0 ? (
          <p className="admin-empty">No records in <code>{tab}</code> yet.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title / Name</th>
                <th>Identifier</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => {
                const label = String(record.title || record.name || record.question || record.alt || record.key || 'Record');
                const identifier = String(record.slug || record.serviceId || record.industryId || record.faqId || record.memberId || record.mediaId || record.key || '');
                const status = typeof record.publicationStatus === 'string' ? record.publicationStatus : 'active';
                return (
                  <tr key={record._id}>
                    <td>{label}</td>
                    <td><code>{identifier}</code></td>
                    <td><span className={`admin-pill admin-pill--${status}`}>{status}</span></td>
                    <td className="admin-table__actions">
                      {(tab === 'services' || tab === 'site_settings') && (
                        <button type="button" onClick={() => openEditor(record)}>Edit</button>
                      )}
                      {typeof record.publicationStatus === 'string' && (
                        <button type="button" onClick={() => toggleStatus(record)}>
                          {status === 'published' ? 'Move to draft' : 'Publish'}
                        </button>
                      )}
                      {canDelete && (
                        <button type="button" className="is-danger" onClick={() => handleDelete(record)}>Delete</button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
