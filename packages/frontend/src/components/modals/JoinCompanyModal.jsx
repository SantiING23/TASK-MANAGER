import React, { useState } from 'react';
import styles from './Modal.module.css';

const JoinCompanyModal = ({ isOpen, onClose, onSubmit, loading, error }) => {
    const [joinCode, setJoinCode] = useState('');

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(joinCode);
    };

    return (
        <div className={styles.modalOverlay} onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
        }}>
            <div className={styles.modalContent}>
                <button className={styles.modalClose} onClick={onClose}>×</button>
                <div className={styles.modalHeader}>
                    <h2>Unirse a un Equipo</h2>
                </div>

                <p style={{ marginBottom: '1.5rem', color: '#666', fontSize: '0.9rem' }}>
                    Ingresa el código secreto proporcionado por el administrador.
                </p>

                <form onSubmit={handleSubmit}>
                    <div className={styles.formGroup}>
                        <label>Código Secreto</label>
                        <input 
                            type="text" 
                            required 
                            value={joinCode}
                            onChange={(e) => setJoinCode(e.target.value)}
                            placeholder="Ej: A1B2C3D4"
                        />
                    </div>

                    {error && <div className={styles.errorMessage}>{error}</div>}

                    <div className={styles.modalFooter}>
                        <button type="button" className={styles.btnSecondary} onClick={onClose} disabled={loading}>
                            Cancelar
                        </button>
                        <button type="submit" className={styles.btnPrimary} disabled={loading}>
                            {loading ? 'Verificando...' : 'Ingresar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default JoinCompanyModal;
