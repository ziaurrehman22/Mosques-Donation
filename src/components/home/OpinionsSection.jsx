import { useEffect, useState } from 'react';
import { MessageSquare, Send, Trash2 } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import EmptyState from '../common/EmptyState';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { COLLECTIONS, removeDocument, saveDocument, subscribeCollection } from '../../services/firestore';
import { broadcastChange, subscribeRealtime } from '../../services/realtime';
import { loadFromStorage, saveToStorage } from '../../utils/localStorage';
import { ROLES, STORAGE_KEYS } from '../../utils/constants';
import { formatDate, generateId } from '../../utils/currency';

const MAX_LEN = 500;

function sortNewest(list) {
  return [...list].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
}

export default function OpinionsSection() {
  const { currentUser, isAdminUnlocked } = useAuth();
  const { showToast } = useToast();
  const confirm = useConfirm();

  const [opinions, setOpinions] = useState(() => sortNewest(loadFromStorage(STORAGE_KEYS.OPINIONS, [])));
  const [name, setName] = useState(currentUser?.name || '');
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentUser?.name) setName(currentUser.name);
  }, [currentUser?.name]);

  useEffect(() => {
    const unsubCloud = subscribeCollection(COLLECTIONS.OPINIONS, (items) => {
      const sorted = sortNewest(items);
      setOpinions(sorted);
      saveToStorage(STORAGE_KEYS.OPINIONS, sorted);
    });
    const unsubLocal = subscribeRealtime(({ key }) => {
      if (key === STORAGE_KEYS.OPINIONS) {
        setOpinions(sortNewest(loadFromStorage(STORAGE_KEYS.OPINIONS, [])));
      }
    });
    return () => {
      unsubCloud();
      unsubLocal();
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanMsg = message.trim();
    const cleanName = (currentUser?.name || name).trim();

    if (cleanName.length < 2) {
      showToast('Please enter your name.', 'warning');
      return;
    }
    if (cleanMsg.length < 3) {
      showToast('Please write a short opinion (at least 3 characters).', 'warning');
      return;
    }

    setSubmitting(true);
    const id = generateId('op');
    const entry = {
      id,
      userId: currentUser?.id || null,
      authorName: cleanName,
      authorPhoto: currentUser?.photoURL || '',
      role: currentUser?.role || 'guest',
      rating: rating || 0,
      message: cleanMsg.slice(0, MAX_LEN),
      createdAt: new Date().toISOString(),
    };

    const next = sortNewest([entry, ...opinions]);
    setOpinions(next);
    saveToStorage(STORAGE_KEYS.OPINIONS, next);
    broadcastChange(STORAGE_KEYS.OPINIONS);
    await saveDocument(COLLECTIONS.OPINIONS, id, entry);

    setMessage('');
    if (!currentUser) setName('');
    setRating(5);
    setSubmitting(false);
    showToast('Thank you for sharing your opinion!', 'success');
  };

  const handleDelete = async (op) => {
    const ok = await confirm({
      title: 'Delete Opinion?',
      message: `Remove comment by "${op.authorName}"?`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!ok) return;

    const next = opinions.filter((item) => item.id !== op.id);
    setOpinions(next);
    saveToStorage(STORAGE_KEYS.OPINIONS, next);
    broadcastChange(STORAGE_KEYS.OPINIONS);
    await removeDocument(COLLECTIONS.OPINIONS, op.id);
    showToast('Opinion removed.', 'info');
  };

  const canDelete = (op) => Boolean(isAdminUnlocked || (currentUser?.id && op.userId === currentUser.id));

  return (
    <section className="section islamic-pattern-bg" id="opinions">
      <div className="container">
        <div className="section-header centered">
          <span className="section-eyebrow">Community Voice</span>
          <h2 className="section-title">Share Your Opinion</h2>
          <p className="section-subtitle">
            Read real feedback from our community or share your own thoughts, suggestions, and experience with Al-Minar.
          </p>
        </div>

        <div className="opinions-layout">
          {/* Comment Composer */}
          <form className="card card-body opinion-composer" onSubmit={handleSubmit}>
            <div className="flex items-center gap-2 mb-4">
              <div className="dash-stat-icon" style={{ width: 38, height: 38 }}>
                <MessageSquare size={18} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.05rem', marginBottom: 2 }}>Write a Comment</h3>
                <p className="text-xs text-secondary">Visible publicly to the community in real time.</p>
              </div>
            </div>

            {!currentUser && (
              <div className="form-group mb-4">
                <label className="form-label" htmlFor="opinion-name">
                  Your Name <span className="required">*</span>
                </label>
                <input
                  id="opinion-name"
                  type="text"
                  className="form-control"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={60}
                />
              </div>
            )}

            <div className="form-group mb-4">
              <span className="form-label">Experience Rating</span>
              <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="opinion-star-btn"
                    aria-label={`${star} star${star > 1 ? 's' : ''}`}
                    aria-pressed={rating >= star}
                  >
                    <i
                      className={rating >= star ? 'fa-solid fa-star' : 'fa-regular fa-star'}
                      style={{ fontSize: '1.15rem', color: rating >= star ? '#D4AF37' : 'var(--color-text-secondary)' }}
                      aria-hidden="true"
                    />
                  </button>
                ))}
                <span className="text-xs text-secondary" style={{ marginLeft: 8 }}>{rating}/5</span>
              </div>
            </div>

            <div className="form-group mb-4">
              <div className="flex justify-between items-center">
                <label className="form-label" htmlFor="opinion-text">
                  Your Opinion <span className="required">*</span>
                </label>
                <span className="text-xs text-secondary">{message.length}/{MAX_LEN}</span>
              </div>
              <textarea
                id="opinion-text"
                className="form-control"
                rows={4}
                maxLength={MAX_LEN}
                placeholder="Share your feedback, appreciation, or suggestion..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <Button type="submit" variant="primary" disabled={submitting} className="w-full">
              <Send size={15} /> {submitting ? 'Posting...' : 'Post Opinion'}
            </Button>
          </form>

          {/* Opinions Feed */}
          <div className="flex-col gap-3">
            <div className="flex justify-between items-center mb-1">
              <h3 style={{ fontSize: '1.05rem' }}>
                Community Comments <span className="text-secondary font-normal">({opinions.length})</span>
              </h3>
            </div>

            {opinions.length === 0 ? (
              <EmptyState
                icon={MessageSquare}
                title="No opinions yet"
                description="Be the first to share your thoughts or suggestions with the community."
              />
            ) : (
              <div className="opinion-list">
                {opinions.map((op) => {
                  const roleLabel = op.role === ROLES.COMMITTEE
                    ? 'Committee'
                    : op.role === ROLES.DONOR
                      ? 'Donor'
                      : 'Guest';
                  const roleVariant = op.role === ROLES.COMMITTEE
                    ? 'gold'
                    : op.role === ROLES.DONOR
                      ? 'success'
                      : 'neutral';
                  const initial = (op.authorName || 'U').charAt(0).toUpperCase();

                  return (
                    <article key={op.id} className="card card-body opinion-card">
                      <div className="flex justify-between items-start gap-3">
                        <div className="flex items-center gap-3" style={{ minWidth: 0 }}>
                          <div className="dashboard-avatar" style={{ flexShrink: 0, overflow: 'hidden' }}>
                            {op.authorPhoto ? (
                              <img src={op.authorPhoto} alt={op.authorName} className="user-avatar-img" />
                            ) : initial}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div className="flex items-center gap-2 flex-wrap">
                              <strong className="text-sm">{op.authorName}</strong>
                              <Badge variant={roleVariant}>{roleLabel}</Badge>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-secondary" style={{ marginTop: 2 }}>
                              <span>{formatDate(op.createdAt)}</span>
                              {op.rating > 0 && (
                                <span className="flex items-center gap-1" style={{ color: '#D4AF37' }}>
                                  <i className="fa-solid fa-star" style={{ fontSize: '0.72rem' }} aria-hidden="true" /> {op.rating}.0
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {canDelete(op) && (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm btn-icon"
                            onClick={() => handleDelete(op)}
                            title="Delete opinion"
                            aria-label="Delete opinion"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                      <p className="opinion-text">{op.message}</p>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
