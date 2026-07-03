import { Link } from 'react-router-dom';

export default function Footer({ settings }) {
  return (
    <footer className="relative mt-0 border-t" style={{ borderColor: 'var(--ocean-mist)', background: 'var(--sand-white)' }}>
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-3 gap-12 mb-12">
          {/* Brand */}
          <div>
            <p className="font-display text-3xl font-light mb-2" style={{ color: 'var(--deep-driftwood)' }}>Knotty Dolls Haven</p>
            <p className="text-sm font-body italic mb-4" style={{ color: 'var(--warm-coral)' }}>Handmade with love</p>
            <p className="text-sm font-body leading-relaxed" style={{ color: 'var(--deep-driftwood)', opacity: 0.65 }}>
              Each doll is woven from pure coastal warmth, shaped by patient hands, and infused with love. Based in New Zealand.
            </p>
          </div>
          {/* Links */}
          <div>
            <p className="text-xs tracking-[0.25em] uppercase font-body font-semibold mb-6" style={{ color: 'var(--deep-driftwood)' }}>Navigate</p>
            <div className="space-y-3">
              {[{ to: '/', label: 'Home' }, { to: '/store', label: 'Shop' }, { to: '/reviews', label: 'Reviews' }, { to: '/claim', label: '✦ Rewards' }, { to: '/account', label: 'My Account' }].map(l => (
                <Link key={l.to} to={l.to} className="block text-sm font-body hover:opacity-100 transition-opacity" style={{ color: 'var(--deep-driftwood)', opacity: 0.65 }}>
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
          {/* Contact */}
          <div>
            <p className="text-xs tracking-[0.25em] uppercase font-body font-semibold mb-6" style={{ color: 'var(--deep-driftwood)' }}>Contact</p>
            <div className="space-y-3">
              {settings?.contact_whatsapp && (
                <a href={`https://wa.me/${settings.contact_whatsapp.replace(/\D/g,'')}`} target="_blank" rel="noreferrer"
                  className="block text-sm font-body hover:opacity-100 transition-opacity" style={{ color: 'var(--deep-driftwood)', opacity: 0.65 }}>
                  WhatsApp: {settings.contact_whatsapp}
                </a>
              )}
              {settings?.contact_gmail && (
                <a href={`mailto:${settings.contact_gmail}`}
                  className="block text-sm font-body hover:opacity-100 transition-opacity" style={{ color: 'var(--deep-driftwood)', opacity: 0.65 }}>
                  Email: {settings.contact_gmail}
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="knot-divider w-full mb-8" />
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs font-body" style={{ color: 'var(--deep-driftwood)', opacity: 0.45 }}>
            © {new Date().getFullYear()} Knotty Dolls Haven. All rights reserved. New Zealand.
          </p>
          <p className="text-xs font-body italic" style={{ color: 'var(--warm-coral)', opacity: 0.65 }}>✦ Handmade with love, every knot</p>
        </div>
      </div>
    </footer>
  );
}