import { MessageCircle } from 'lucide-react';
import { waLink } from '@/lib/utils';

/** Tombol WhatsApp biasa via wa.me (sesuai PRD — bukan WhatsApp Business API). */
export function WhatsAppFloat({ number, message }: { number: string; message: string }) {
  const href = waLink(number, message);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat via WhatsApp"
      className="group fixed z-40 flex items-center gap-2 rounded-full bg-[#25D366] py-3 pl-3 pr-3 font-semibold text-[#062b14] shadow-[0_10px_30px_-8px_#25D36699] transition-all hover:pr-5"
      style={{
        right: 'max(20px, env(safe-area-inset-right, 0px))',
        bottom: 'calc(20px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#25D366]/30 [animation-duration:2.6s]" />
      <MessageCircle size={24} aria-hidden="true" />
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm transition-all duration-300 group-hover:max-w-[120px] sm:inline">
        WhatsApp
      </span>
    </a>
  );
}

export function WhatsAppButton({ number, message, label = 'Chat WhatsApp' }: { number: string; message: string; label?: string }) {
  const href = waLink(number, message);
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="btn-ghost">
      <MessageCircle size={18} aria-hidden="true" className="text-[#25D366]" />
      {label}
    </a>
  );
}
