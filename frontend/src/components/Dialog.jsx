import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function Dialog({ children, label, onClose, className = '' }) {
  const ref = useRef(null);
  const closing = useRef(false);
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    const node = ref.current;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onClose();
      return;
    }
    node.classList.add('leaving');
    node
      .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, fill: 'forwards' })
      .finished.then(onClose, () => {});
  };
  useEffect(() => {
    const node = ref.current;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    node.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      node.close();
      document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`dialog ${className}`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const r = ref.current.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            close();
        }
      }}
    >
      <button className="round dialog-close" onClick={close} aria-label={`Close ${label}`}>
        <X />
      </button>
      {children}
    </dialog>
  );
}
