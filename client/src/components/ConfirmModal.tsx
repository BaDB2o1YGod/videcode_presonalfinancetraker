import React from 'react';
import { FaExclamationTriangle, FaTimes } from 'react-icons/fa';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDangerous?: boolean;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'ยืนยัน',
  onConfirm,
  onCancel,
  isDangerous = true,
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content glass-card" style={{ padding: '24px' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          {isDangerous && (
            <div style={{
              background: 'var(--expense-bg)',
              border: '1px solid var(--expense-border)',
              borderRadius: 10,
              padding: 10,
              flexShrink: 0,
            }}>
              <FaExclamationTriangle size={18} color="var(--expense)" />
            </div>
          )}
          <div style={{ flex: 1 }}>
            <h3 style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '1rem', marginBottom: 6 }}>
              {title}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6 }}>
              {message}
            </p>
          </div>
          <button
            className="btn-ghost"
            style={{ padding: '4px', border: 'none', flexShrink: 0 }}
            onClick={onCancel}
          >
            <FaTimes size={17} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
          <button id="confirm-cancel-btn" className="btn-ghost" onClick={onCancel}>
            ยกเลิก
          </button>
          <button
            id="confirm-action-btn"
            className={isDangerous ? 'btn-danger' : 'btn-primary'}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
