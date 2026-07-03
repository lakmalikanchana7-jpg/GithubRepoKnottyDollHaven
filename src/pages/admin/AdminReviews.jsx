const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import { Star, CheckCircle, Trash2 } from 'lucide-react';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');

  useEffect(() => {
    db.entities.Review.list('-created_date', 100).then(setReviews).finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? reviews : reviews.filter(r => r.status === filter);

  const approve = async (review) => {
    await db.entities.Review.update(review.id, { status: 'approved' });
    setReviews(prev => prev.map(r => r.id === review.id ? { ...r, status: 'approved' } : r));
  };

  const deleteReview = async (review) => {
    if (!window.confirm('Hide this review? It will be removed from public view, but the author will still see it on their account.')) return;
    await db.entities.Review.update(review.id, { status: 'rejected' });
    setReviews(prev => prev.map(r => r.id === review.id ? { ...r, status: 'rejected' } : r));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Reviews</h1>
        <div className="flex gap-2">
          {['pending', 'approved', 'all'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold font-body capitalize transition-all"
              style={filter === s ? { background: 'var(--warm-coral)', color: 'white' } : { background: 'rgba(255,255,255,0.6)', color: 'var(--deep-driftwood)', border: '1px solid var(--ocean-mist)' }}>
              {s} {filter !== s && s !== 'all' && `(${reviews.filter(r => r.status === s).length})`}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="glass-card h-24 animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="font-display text-2xl font-light" style={{ color: 'var(--deep-driftwood)' }}>No {filter} reviews</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(review => (
            <motion.div key={review.id} className="glass-card p-5" layout>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <p className="text-sm font-semibold font-body" style={{ color: 'var(--deep-driftwood)' }}>{review.customer_name || 'Anonymous'}</p>
                    <span className="text-xs font-body px-2 py-0.5 rounded-full capitalize"
                      style={{
                        background: review.status === 'approved' ? 'rgba(100,180,100,0.2)' : review.status === 'pending' ? 'rgba(242,165,142,0.3)' : 'rgba(200,200,200,0.3)',
                        color: review.status === 'approved' ? '#2D6B2D' : 'var(--deep-driftwood)'
                      }}>
                      {review.status}
                    </span>
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} size={12} fill={review.rating >= s ? 'var(--knotty-gold)' : 'none'} style={{ color: 'var(--knotty-gold)' }} />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm font-body leading-relaxed" style={{ color: 'var(--deep-driftwood)', opacity: 0.75 }}>{review.review_text}</p>
                  <p className="text-xs font-body mt-2" style={{ color: 'var(--muted-foreground)' }}>
                    {new Date(review.created_date).toLocaleDateString()} · Product ID: {review.product_id?.slice(0, 8)}...
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  {review.status === 'pending' && (
                    <button onClick={() => approve(review)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold font-body transition-all"
                      style={{ background: 'rgba(100,180,100,0.15)', color: '#2D6B2D' }}>
                      <CheckCircle size={12} /> Approve
                    </button>
                  )}
                  <button onClick={() => deleteReview(review)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold font-body transition-all"
                    style={{ background: 'rgba(232,128,106,0.15)', color: 'var(--warm-coral)' }}>
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}