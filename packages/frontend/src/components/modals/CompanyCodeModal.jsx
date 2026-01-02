import React from 'react';
import styles from './Modal.module.css';

const CompanyCodeModal = ({ isOpen, onClose, company }) => {
    if (!isOpen) return null;

    return (
        <div className={styles.modalOverlay} onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
        }}>
            <div className={styles.modalContent}>
                <button className={styles.modalClose} onClick={onClose}>×</button>
                <div className={styles.modalHeader}>
                    <h3>Código de Compañía</h3>
                </div>
                
                <div style={{ background: '#2f2f2f', padding: '1.5rem', borderRadius: '12px', margin: '1rem 0', textAlign: 'center', border: '1px solid #424242' }}>
                    <p style={{ color: '#9ca3af', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                        Comparte este código con tu equipo para que puedan unirse:
                    </p>
                    <div style={{ 
                        fontFamily: 'monospace', 
                        fontSize: '2.5rem', 
                        fontWeight: '700', 
                        letterSpacing: '0.25em', 
                        color: '#ececec' 
                    }}>
                        {company?.secretCode || company?.code || 'N/A'}
                    </div>
                </div>

                <div className={styles.modalFooter}>
                    <button className={styles.btnPrimary} onClick={onClose} style={{ width: '100%' }}>
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CompanyCodeModal;
