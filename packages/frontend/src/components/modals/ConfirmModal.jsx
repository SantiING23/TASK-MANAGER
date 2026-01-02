import React from 'react';
import styles from './Modal.module.css';

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Eliminar' }) => {
    if (!isOpen) return null;

    return (
        <div className={styles.modalOverlay} onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
        }}>
            <div className={styles.modalContent} style={{ maxWidth: '400px' }}>
                <button className={styles.modalClose} onClick={onClose}>×</button>
                <div className={styles.modalHeader}>
                    <h3>{title}</h3>
                </div>
                
                <div style={{ margin: '1.5rem 0' }}>
                    <p style={{ color: '#d1d5db', lineHeight: '1.6' }}>
                        {message}
                    </p>
                </div>

                <div className={styles.modalFooter}>
                    <button 
                        type="button" 
                        className={styles.btnSecondary} 
                        onClick={onClose}
                    >
                        Cancelar
                    </button>
                    <button 
                        type="button" 
                        className={styles.btnDanger} 
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;
