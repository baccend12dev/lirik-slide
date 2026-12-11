import { useRef, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { Button } from './button';

export function Modal({ title, description, onClose, children }: {
  title: string; description: string; onClose: () => void; children: ReactNode;
}) {
  const origin = useRef(document.activeElement);
  return <Dialog.Root open onOpenChange={open => { if (!open) onClose(); }}>
    <Dialog.Portal>
      <Dialog.Overlay className="dialog-overlay" />
      <Dialog.Content className="dialog-content"
        onOpenAutoFocus={event => {
          const field = event.currentTarget instanceof HTMLElement
            ? event.currentTarget.querySelector<HTMLElement>('[data-autofocus]') : null;
          if (field) { event.preventDefault(); field.focus(); }
        }}
        onCloseAutoFocus={event => {
          if (origin.current instanceof HTMLElement && origin.current.isConnected) {
            event.preventDefault();
            origin.current.focus();
          }
        }}>
        <Dialog.Title>{title}</Dialog.Title>
        <Dialog.Description>{description}</Dialog.Description>
        <Dialog.Close asChild><Button className="dialog-close" variant="ghost" size="icon" aria-label="Tutup"><X /></Button></Dialog.Close>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
