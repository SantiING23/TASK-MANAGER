import styles from './Modal.module.css';
import DateRangeIcon from '@mui/icons-material/DateRange';

const TaskDetailModal = ({ isOpen, onClose, task, getStatusLabel, members = [] }) => {
    if (!isOpen || !task) return null;

    // Use == for loose equality since IDs might be string vs number
    const assignedUser = members.find(m => m.id == task.assignedUserId);

    return (
        <div className={styles.modalOverlay} onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
        }}>
            <div className={styles.modalContent}>
                <button className={styles.modalClose} onClick={onClose}>×</button>
                <div className={styles.modalHeader}>
                    <h3>Detalle de la Tarea</h3>
                </div>

                <div className={styles.taskDetailBody}>
                    <h2 className={styles.taskTitle}>{task.title}</h2>
                    
                    <div className={styles.descriptionBox}>
                        <p>{task.description || 'Sin descripción'}</p>
                    </div>
                    
                    <div className={styles.infoGrid}>
                        <div className={styles.infoRow}>
                            <span className={styles.infoLabel}>Estado:</span> 
                            <span className={styles.infoValue}>
                                {getStatusLabel ? getStatusLabel(task.status) : task.status}
                            </span>
                        </div>
                        <div className={styles.infoRow}>
                            <span className={styles.infoLabel}>Prioridad:</span> 
                            <span className={`${styles.priorityBadge} ${styles[task.priority?.toLowerCase()]}`}>
                                {task.priority}
                            </span>
                        </div>
                        <div className={styles.infoRow}>
                            <span className={styles.infoLabel}>Creación:</span> 
                            <span className={styles.infoValue}>
                                <DateRangeIcon style={{ fontSize: '1rem', marginRight: '6px', verticalAlign: 'middle', opacity: 0.6 }} />
                                {new Date(task.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}
                            </span>
                        </div>
                        {task.dueDate && (
                            <div className={styles.infoRow}>
                                <span className={styles.infoLabel}>Vencimiento:</span> 
                                <span className={styles.infoValue}>
                                    <DateRangeIcon style={{ fontSize: '1rem', marginRight: '6px', verticalAlign: 'middle', opacity: 0.6 }} />
                                    {new Date(task.dueDate).toLocaleDateString(undefined, { dateStyle: 'long' })}
                                </span>
                            </div>
                        )}
                        <div className={styles.infoRow}>
                            <span className={styles.infoLabel}>Encargado:</span> 
                            <div className={styles.assignedUser}>
                                <div className={styles.avatarCircle}>
                                    {assignedUser ? assignedUser.name.charAt(0) : '?'}
                                </div>
                                <span className={styles.infoValue}>
                                    {assignedUser ? assignedUser.name : 'Sin asignar'}
                                </span>
                            </div>
                        </div>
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

export default TaskDetailModal;
