const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import MediaUploadField from '@/components/MediaUploadField';
import { Plus, Trash2, Save, GripVertical } from 'lucide-react';

const ANIMATION_OPTIONS = [
  { value: 'pinned_zoom', label: 'Pinned Zoom' },
  { value: 'diagonal_split', label: 'Diagonal Split' },
  { value: 'floating_cards', label: 'Floating Cards' },
  { value: 'horizontal_slide', label: 'Horizontal Slide' },
  { value: 'staggered_grid', label: 'Staggered Grid' },
];

export default function AdminHomepage() {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);

  useEffect(() => {
    db.entities.HomepageSection.list('order', 10).then(s => setSections(s)).finally(() => setLoading(false));
  }, []);

  const addSection = async () => {
    const newSection = await db.entities.HomepageSection.create({
      order: sections.length + 1,
      heading: 'New Section',
      description: '',
      animation_style: ANIMATION_OPTIONS[sections.length % ANIMATION_OPTIONS.length].value,
      media_type: 'image',
      is_active: true,
    });
    setSections(prev => [...prev, newSection]);
  };

  const update = (id, key, val) => {
    setSections(prev => prev.map(s => s.id === id ? { ...s, [key]: val } : s));
  };

  const save = async (section) => {
    setSaving(section.id);
    await db.entities.HomepageSection.update(section.id, section);
    setSaving(null);
  };

  const deleteSection = async (id) => {
    if (!window.confirm('Delete this section?')) return;
    await db.entities.HomepageSection.delete(id);
    setSections(prev => prev.filter(s => s.id !== id));
  };

  const Input = ({ label, value, onChange, placeholder, multiline = false }) => (
    <div>
      {label && <label className="block text-xs font-body font-medium mb-1" style={{ color: 'var(--deep-driftwood)' }}>{label}</label>}
      {multiline ? (
        <textarea value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={3}
          className="w-full px-3 py-2 rounded-xl text-sm font-body border focus:outline-none resize-none"
          style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
      ) : (
        <input value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          className="w-full px-3 py-2 rounded-xl text-sm font-body border focus:outline-none"
          style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
      )}
    </div>
  );

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Homepage Sections</h1>
        <button onClick={addSection} className="btn-coral flex items-center gap-2 text-sm">
          <Plus size={16} /> Add Section
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="glass-card h-32 animate-pulse" />)}</div>
      ) : (
        <div className="space-y-4">
          {sections.map((section, i) => (
            <motion.div key={section.id} className="glass-card p-5 space-y-4" layout>
              <div className="flex items-center gap-3">
                <GripVertical size={16} style={{ color: 'var(--muted-foreground)' }} />
                <div className="flex-1">
                  <p className="text-sm font-semibold font-body" style={{ color: 'var(--deep-driftwood)' }}>Section {i + 1}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => update(section.id, 'is_active', !section.is_active)}
                    className="text-xs font-body px-3 py-1 rounded-full"
                    style={section.is_active ? { background: 'rgba(100,180,100,0.2)', color: '#2D6B2D' } : { background: 'rgba(200,200,200,0.3)', color: 'var(--muted-foreground)' }}>
                    {section.is_active ? 'Active' : 'Hidden'}
                  </button>
                  <button onClick={() => save(section)} disabled={saving === section.id}
                    className="btn-coral text-xs flex items-center gap-1 py-1.5">
                    <Save size={12} /> {saving === section.id ? 'Saving...' : 'Save'}
                  </button>
                  <button onClick={() => deleteSection(section.id)} className="p-1.5 rounded-xl hover:bg-red-50">
                    <Trash2 size={14} style={{ color: 'var(--warm-coral)' }} />
                  </button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <Input label="Heading" value={section.heading} onChange={v => update(section.id, 'heading', v)} placeholder="Section heading" />
                <div>
                  <label className="block text-xs font-body font-medium mb-1" style={{ color: 'var(--deep-driftwood)' }}>Animation Style</label>
                  <select value={section.animation_style || 'pinned_zoom'} onChange={e => update(section.id, 'animation_style', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-sm font-body border focus:outline-none"
                    style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }}>
                    {ANIMATION_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              </div>

              <Input label="Description" value={section.description} onChange={v => update(section.id, 'description', v)} placeholder="Section description..." multiline />

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-body font-medium mb-1" style={{ color: 'var(--deep-driftwood)' }}>Media Type</label>
                  <select value={section.media_type || 'image'} onChange={e => update(section.id, 'media_type', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-sm font-body border focus:outline-none"
                    style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }}>
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                  </select>
                </div>
              </div>

              {section.media_type === 'video' ? (
                <MediaUploadField label="Video" value={section.video_url} onChange={v => update(section.id, 'video_url', v)}
                  hint="Vimeo, YouTube, Streamable URL or .mp4 file" accept="video/*" />
              ) : (
                <MediaUploadField label="Image" value={section.image_url} onChange={v => update(section.id, 'image_url', v)} accept="image/*" />
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}