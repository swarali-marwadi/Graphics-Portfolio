import { useEffect, useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import { STUDIO_EMAIL } from '../data/portfolio';

interface InquiryModalProps {
  open: boolean;
  onClose: () => void;
}

export function InquiryModal({ open, onClose }: InquiryModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [scope, setScope] = useState('Visual Identity');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !email.includes('@') || !message.trim()) {
      setError('Please enter your name, a valid email address, and a brief project note.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setError('');
    setName('');
    setEmail('');
    setMessage('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      style={{ backgroundColor: 'rgba(17, 17, 16, 0.72)', backdropFilter: 'blur(6px)' }}
      onClick={resetAndClose}
    >
      <div
        className="w-full max-w-lg rounded-[var(--radius-card)] border p-6 sm:p-8"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-rule)',
          color: 'var(--color-ink)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="inquiry-modal-title"
              className="font-display text-2xl font-semibold tracking-tight"
            >
              Start a conversation
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--color-muted)' }}>
              Currently booking commissions for Q2 and Q3. Or write directly to {STUDIO_EMAIL}.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close inquiry dialog"
            onClick={resetAndClose}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border transition-colors hover:bg-black/5"
            style={{ borderColor: 'var(--color-rule)', color: 'var(--color-ink)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-8 flex flex-col items-start gap-4 border-t pt-6" style={{ borderColor: 'var(--color-rule)' }}>
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full"
              style={{ backgroundColor: 'rgba(29, 78, 216, 0.1)', color: 'var(--color-accent)' }}
            >
              <Check className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold">Inquiry received</h3>
              <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
                Thank you, {name}. This preview simulates form submission—no external message was
                sent, but your brief details for {scope.toLowerCase()} were captured locally.
              </p>
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-2 cursor-pointer rounded-[var(--radius-control)] px-5 py-2.5 text-sm font-medium"
              style={{
                backgroundColor: 'var(--color-ink)',
                color: 'var(--color-surface)',
              }}
            >
              Return to portfolio
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
            <div>
              <label htmlFor="inquiry-name" className="mb-1.5 block text-sm font-medium">
                Name
              </label>
              <input
                id="inquiry-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Hannah Meier"
                className="w-full rounded-[var(--radius-control)] border px-3.5 py-2.5 text-sm"
                style={{
                  borderColor: 'var(--color-rule-strong)',
                  backgroundColor: 'var(--color-canvas)',
                  color: 'var(--color-ink)',
                }}
              />
            </div>

            <div>
              <label htmlFor="inquiry-email" className="mb-1.5 block text-sm font-medium">
                Email
              </label>
              <input
                id="inquiry-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="hannah@institution.org"
                className="w-full rounded-[var(--radius-control)] border px-3.5 py-2.5 text-sm"
                style={{
                  borderColor: 'var(--color-rule-strong)',
                  backgroundColor: 'var(--color-canvas)',
                  color: 'var(--color-ink)',
                }}
              />
            </div>

            <div>
              <label htmlFor="inquiry-scope" className="mb-1.5 block text-sm font-medium">
                Commission focus
              </label>
              <select
                id="inquiry-scope"
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                className="w-full rounded-[var(--radius-control)] border px-3.5 py-2.5 text-sm"
                style={{
                  borderColor: 'var(--color-rule-strong)',
                  backgroundColor: 'var(--color-canvas)',
                  color: 'var(--color-ink)',
                }}
              >
                <option value="Visual Identity">Visual Identity</option>
                <option value="Editorial & Book Design">Editorial &amp; Book Design</option>
                <option value="Packaging & Editions">Packaging &amp; Editions</option>
                <option value="Exhibition & Posters">Exhibition &amp; Posters</option>
              </select>
            </div>

            <div>
              <label htmlFor="inquiry-message" className="mb-1.5 block text-sm font-medium">
                Project brief &amp; timeline
              </label>
              <textarea
                id="inquiry-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share a short outline of the publication, identity, or exhibition schedule."
                className="w-full resize-none rounded-[var(--radius-control)] border px-3.5 py-2.5 text-sm"
                style={{
                  borderColor: 'var(--color-rule-strong)',
                  backgroundColor: 'var(--color-canvas)',
                  color: 'var(--color-ink)',
                }}
              />
            </div>

            {error && (
              <p role="alert" className="text-sm font-medium" style={{ color: '#b91c1c' }}>
                {error}
              </p>
            )}

            <div className="mt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={resetAndClose}
                className="cursor-pointer rounded-[var(--radius-control)] px-4 py-2.5 text-sm font-medium transition-colors hover:bg-black/5"
                style={{ color: 'var(--color-muted)' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-[var(--radius-control)] px-6 py-2.5 text-sm font-medium transition-colors"
                style={{
                  backgroundColor: 'var(--color-accent)',
                  color: 'var(--color-accent-ink)',
                }}
              >
                Send inquiry
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
