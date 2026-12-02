import React from 'react';
import { useToast } from '../hooks/useToast';
import '../styles/Toast.css';

export const Toast = () => {
  const { toasts } = useToast();

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      ))}
    </div>
  );
};
