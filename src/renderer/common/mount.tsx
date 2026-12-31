import { type ReactNode, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

export function mount(node: ReactNode): void {
  const root = document.getElementById('root');
  if (root) createRoot(root).render(<StrictMode>{node}</StrictMode>);
}
