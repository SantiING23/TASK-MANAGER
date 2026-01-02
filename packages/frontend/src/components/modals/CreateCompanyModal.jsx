import React, { useState } from 'react';
import styles from './Modal.module.css';

const CreateCompanyModal = ({ isOpen, onClose, onSubmit, loading, error }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        employeeCount: '',
        location: ''
    });

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <div className={styles.modalOverlay} onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
        }}>
            <div className={styles.modalContent}>
                <button className={styles.modalClose} onClick={onClose}>×</button>
                <div className={styles.modalHeader}>
                    <h2>Nueva Compañía</h2>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className={styles.formGroup}>
                        <label>Nombre de la Empresa</label>
                        <input 
                            type="text" 
                            required 
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            placeholder="Ej: Tech Solutions Inc."
                        />
                    </div>
                    
                    <div className={styles.formGroup}>
                        <label>Descripción (Opcional)</label>
                        <textarea 
                            value={formData.description}
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                            placeholder="¿A qué se dedican?"
                            rows={2}
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Número de Empleados</label>
                        <input 
                            type="number" 
                            required
                            value={formData.employeeCount}
                            onChange={(e) => setFormData({...formData, employeeCount: e.target.value})}
                            placeholder="Ej: 50"
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Ubicación</label>
                        <input 
                            type="text" 
                            value={formData.location}
                            onChange={(e) => setFormData({...formData, location: e.target.value})}
                            placeholder="Ej: Ciudad de México"
                        />
                    </div>
                    
                    {error && <div className={styles.errorMessage}>{error}</div>}
                    
                    <div className={styles.modalFooter}>
                        <button type="button" className={styles.btnSecondary} onClick={onClose} disabled={loading}>
                            Cancelar
                        </button>
                        <button type="submit" className={styles.btnPrimary} disabled={loading}>
                            {loading ? 'Creando...' : 'Crear Compañía'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateCompanyModal;
