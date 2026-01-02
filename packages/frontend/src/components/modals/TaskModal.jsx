import React, { useState, useEffect } from 'react';
import styles from './Modal.module.css';

const TaskModal = ({ isOpen, onClose, onSubmit, task = null, members = [] }) => {
    const [taskData, setTaskData] = useState({
        title: '',
        description: '',
        priority: 'MEDIA',
        dueDate: '',
        assignedUserId: ''
    });

    useEffect(() => {
        if (isOpen && task) {
            setTaskData({
                title: task.title || '',
                description: task.description || '',
                priority: task.priority || 'MEDIA',
                dueDate: task.dueDate ? task.dueDate.slice(0, 16) : '',
                assignedUserId: task.assignedUserId || ''
            });
        } else if (!isOpen) {
            setTaskData({
                title: '',
                description: '',
                priority: 'MEDIA',
                dueDate: '',
                assignedUserId: ''
            });
        }
    }, [isOpen, task]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(taskData);
    };

    return (
        <div className={styles.modalOverlay} onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
        }}>
            <div className={styles.modalContent}>
                <button className={styles.modalClose} onClick={onClose}>×</button>
                <div className={styles.modalHeader}>
                    <h3>{task ? 'Editar Tarea' : 'Nueva Tarea'}</h3>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className={styles.formGroup}>
                        <label>Título</label>
                        <input
                            placeholder="Ej: Diseñar landing page"
                            value={taskData.title}
                            onChange={e => setTaskData({ ...taskData, title: e.target.value })}
                            required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Descripción</label>
                        <textarea
                            placeholder="Detalles de la tarea..."
                            value={taskData.description}
                            onChange={e => setTaskData({ ...taskData, description: e.target.value })}
                            rows={3}
                        />
                    </div>

                    <div className={styles.formRow}>
                        <div className={`${styles.formGroup} ${styles.flex1}`}>
                            <label>Prioridad</label>
                            <select
                                value={taskData.priority}
                                onChange={e => setTaskData({ ...taskData, priority: e.target.value })}
                            >
                                <option value="BAJA">Baja</option>
                                <option value="MEDIA">Media</option>
                                <option value="ALTA">Alta</option>
                            </select>
                        </div>

                        <div className={`${styles.formGroup} ${styles.flex1}`}>
                            <label>Fecha de Vencimiento</label>
                            <input
                                type="datetime-local"
                                value={taskData.dueDate}
                                onChange={e => setTaskData({ ...taskData, dueDate: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label>Encargado</label>
                        <select
                            value={taskData.assignedUserId}
                            onChange={e => setTaskData({ ...taskData, assignedUserId: e.target.value })}
                        >
                            <option value="">Sin asignar</option>
                            {members.map(member => (
                                <option key={member.id} value={member.id}>
                                    {member.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className={styles.modalFooter}>
                        <button type="button" className={styles.btnSecondary} onClick={onClose}>
                            Cancelar
                        </button>
                        <button type="submit" className={styles.btnPrimary}>
                            {task ? 'Guardar Cambios' : 'Crear Tarea'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TaskModal;
