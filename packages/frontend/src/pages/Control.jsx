import { useState, useEffect, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { projectService, companyService, taskService, userService, notificationService } from '../services';
import styles from './Control.module.css';
import { useAuth } from '../context/AuthContext';
import CompanyCodeModal from '../components/modals/CompanyCodeModal';
import ProjectModal from '../components/modals/ProjectModal';
import TaskDetailModal from '../components/modals/TaskDetailModal';
import TaskModal from '../components/modals/TaskModal';
import ConfirmModal from '../components/modals/ConfirmModal';

// Material UI Icons
import NotificationsIcon from '@mui/icons-material/Notifications';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import DateRangeIcon from '@mui/icons-material/DateRange';
import FolderIcon from '@mui/icons-material/Folder';
import AssignmentIcon from '@mui/icons-material/Assignment';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import PersonRemoveIcon from '@mui/icons-material/PersonRemove';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

const Control = () => {
    const { companyId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout, refreshUser } = useAuth();

    const [activeView, setActiveView] = useState('kanban');

    // DATA
    const [company, setCompany] = useState(location.state?.company || null);
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [draggedTask, setDraggedTask] = useState(null);
    const [isProjectsExpanded, setIsProjectsExpanded] = useState(true);

    // MODALS
    const [showProjectModal, setShowProjectModal] = useState(false);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [showCodeModal, setShowCodeModal] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [taskToEdit, setTaskToEdit] = useState(null);
    const [taskToDelete, setTaskToDelete] = useState(null);
    const [activeMenu, setActiveMenu] = useState(null); // ID of the task with open menu
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [members, setMembers] = useState([]);
    const [toast, setToast] = useState(null);
    const lastNotifCountRef = useRef(0);

    const [newTask, setNewTask] = useState({
        title: '',
        description: '',
        priority: 'MEDIA',
        dueDate: '',
        assignedUserId: null
    });

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    /* ================= EFFECTS ================= */

    useEffect(() => {
        if (companyId) {
            loadCompany();
            loadProjects();
            loadNotifications();
            loadMembers();
        }
    }, [companyId]);

    // Polling de notificaciones
    useEffect(() => {
        if (!user) return;
        
        const interval = setInterval(() => {
            console.log('Polling notifications...');
            loadNotifications(true); 
        }, 5000); // Cada 5 segundos para feedback inmediato

        return () => clearInterval(interval);
    }, [user]);

    const loadMembers = async () => {
        try {
            const data = await userService.getMembersByCompany(companyId);
            setMembers(data);
        } catch (err) {
            console.error('Error loading members:', err);
        }
    };

    useEffect(() => {
        if (activeView === 'notifications') {
            loadNotifications();
        }
    }, [activeView]);

    useEffect(() => {
        if (selectedProject) loadTasks(selectedProject.id);
    }, [selectedProject]);

    /* ================= LOADERS ================= */

    const loadCompany = async () => {
        try {
            const data = await companyService.getById(companyId);
            setCompany(data);
        } catch (e) {
            console.error('Error loading company:', e);
        }
    };

    const loadProjects = async () => {
        try {
            const data = await projectService.getByCompany(companyId);
            setProjects(data);
            if (data.length > 0 && !selectedProject) {
                setSelectedProject(data[0]);
            }
        } catch (e) {
            console.error(e);
        }
    };

    const loadTasks = async (projectId) => {
        const data = await taskService.getAll({ projectId });
        setTasks(data);
    };

    const loadNotifications = async (isPolling = false) => {
        try {
            const data = await notificationService.getByUser(user.id);
            const unreadCount = data.filter(n => !n.read).length;
            
            console.log(`Notifications loaded. Unread: ${unreadCount}, Prev: ${lastNotifCountRef.current}`);

            // Si es polling y hay más notificaciones no leídas que antes, mostrar toast
            if (isPolling && unreadCount > lastNotifCountRef.current) {
                const latest = data[0];
                if (latest && !latest.read) {
                    console.log('Showing toast for new notification:', latest.title);
                    showToast(latest);
                }
            }

            setNotifications(data);
            lastNotifCountRef.current = unreadCount;
        } catch (e) {
            console.error('Error loading notifications:', e);
        }
    };

    const showToast = (notif) => {
        setToast(notif);
        setTimeout(() => setToast(null), 5000); // Desaparece en 5 segundos
    };

    const handleApproveRequest = async (requestId) => {
        try {
            await companyService.approveRequest(requestId);
            loadNotifications();
            loadMembers(); // 🔥 REFRESH MEMBERS LIST TOO
        } catch (e) {
            console.error('Error approving request:', e);
            alert('Error al aprobar la solicitud');
        }
    };

    const handleRejectRequest = async (requestId) => {
        try {
            await companyService.rejectRequest(requestId);
            loadNotifications();
        } catch (e) {
            console.error('Error rejecting request:', e);
            alert('Error al rechazar la solicitud');
        }
    };

    const handleDeleteNotification = async (notifId) => {
        try {
            await notificationService.delete(notifId);
            loadNotifications();
        } catch (e) {
            console.error('Error deleting notification:', e);
        }
    };

    const handleMarkNotificationAsRead = async (notifId) => {
        try {
            await notificationService.markAsRead(notifId);
            setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, read: true } : n));
        } catch (e) {
            console.error('Error marking notification as read:', e);
        }
    };

    const handleRemoveMember = async (userId) => {
        // Sanitize ID just in case it comes with artifacts
        const cleanId = String(userId).split(':')[0];
        
        if (!window.confirm('¿Estás seguro de que deseas eliminar este miembro de la compañía?')) return;
        try {
            await userService.removeMember(companyId, cleanId);
            setMembers(members.filter(m => String(m.id) !== String(cleanId)));
        } catch (err) {
            console.error('Error removing member:', err);
            alert('Error al eliminar el miembro. Revisa la consola para más detalles.');
        }
    };

    const handleDeleteProject = async (e, projectId) => {
        e.stopPropagation();
        if (!window.confirm('¿Estás seguro de que deseas eliminar este proyecto y todas sus tareas?')) return;
        try {
            await projectService.delete(projectId);
            setProjects(projects.filter(p => p.id !== projectId));
            if (selectedProject?.id === projectId) {
                setSelectedProject(null);
            }
        } catch (err) {
            console.error('Error deleting project:', err);
            alert('Error al eliminar el proyecto');
        }
    };

    /* ================= CREATE ================= */

    const handleCreateProject = async (formData) => {
        try {
            await projectService.create({ ...formData, companyId });
            setShowProjectModal(false);
            loadProjects();
        } catch (err) {
            console.error(err);
            alert('Error al crear proyecto');
        }
    };

    const handleCreateTask = async (taskData) => {
        if (taskToEdit) {
            return handleUpdateTask(taskData);
        }

        const payload = {
            ...taskData,
            projectId: selectedProject.id,
            // Sanitize: ensure empty strings are null
            assignedUserId: taskData.assignedUserId || null,
            dueDate: taskData.dueDate || null
        };

        try {
            await taskService.create(payload);
            setShowTaskModal(false);
            loadTasks(selectedProject.id);
        } catch (error) {
            console.error(error.response?.data || error);
            alert('Error al crear la tarea. Verifica que el servidor esté encendido.');
        }
    };

    const handleUpdateTask = async (taskData) => {
        try {
            const payload = {
                ...taskData,
                projectId: selectedProject.id // Ensure projectId is included
            };
            await taskService.update(taskToEdit.id, payload);
            setShowTaskModal(false);
            setTaskToEdit(null);
            loadTasks(selectedProject.id);
        } catch (err) {
            console.error(err);
            alert('Error al actualizar la tarea');
        }
    };

    const handleDeleteTask = async () => {
        if (!taskToDelete) return;
        try {
            await taskService.delete(taskToDelete.id);
            setTaskToDelete(null);
            loadTasks(selectedProject.id);
        } catch (err) {
            console.error(err);
            alert('Error al eliminar la tarea');
        }
    };

    /* ================= KANBAN DRAG & DROP ================= */

    const handleDragStart = (e, task) => {
        setDraggedTask(task);
        e.currentTarget.style.opacity = '0.5';
    };

    const handleDragEnd = (e) => {
        e.currentTarget.style.opacity = '1';
        setDraggedTask(null);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
    };

    const handleDragLeave = (e) => {
        e.currentTarget.style.background = '';
    };

    const handleDrop = async (e, newStatus) => {
        e.preventDefault();
        e.currentTarget.style.background = '';

        if (!draggedTask) return;

        // Actualizar localmente primero
        setTasks(prev =>
            prev.map(t => t.id === draggedTask.id ? { ...t, status: newStatus } : t)
        );

        // Luego actualizar en el servidor
        try {
            await taskService.updateStatus(draggedTask.id, newStatus);
        } catch (error) {
            console.error('Error al actualizar estado:', error);
            // Recargar tareas si hay error
            loadTasks(selectedProject.id);
        }
    };

    const getTasksByStatus = (status) =>
        tasks.filter(t => t.status === status);

    const getStatusLabel = (status) => {
        const labels = {
            'PENDING': 'Backlog',
            'IN_PROGRESS': 'En Progreso',
            'DONE': 'Hecho'
        };
        return labels[status] || status;
    };

    /* ================= RENDER ================= */

    return (
        <div className={styles.controlContainer}>

            {/* ================= SIDEBAR ================= */}
            <aside className={`${styles.sidebar} ${isSidebarCollapsed ? styles.collapsedSidebar : ''}`}>
                <div className={styles.sidebarHeader}>
                    {!isSidebarCollapsed && (
                        <div className={styles.companyInfo}>
                            <h2 title={company?.name}>{company?.name || 'Compañía'}</h2>
                            <span className={styles.userName}>{user?.name}</span>
                        </div>
                    )}
                    <button 
                        className={styles.sidebarToggle} 
                        onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                        title={isSidebarCollapsed ? "Expandir" : "Contraer"}
                    >
                        {isSidebarCollapsed ? <ArrowForwardIcon /> : <ArrowBackIcon />}
                    </button>
                </div>

                <div className={styles.navSection}>
                    {!isSidebarCollapsed && (
                        <li
                            className={activeView === 'notifications' ? styles.activeNav : ''}
                            onClick={() => setActiveView('notifications')}
                        >
                            <div className={styles.navIconWrapper}>
                                <NotificationsIcon className={styles.navIcon} />
                                {notifications.filter(n => !n.read).length > 0 && (
                                    <span className={styles.sidebarBadge}>
                                        {notifications.filter(n => !n.read).length}
                                    </span>
                                )}
                            </div>
                            <span>Notificaciones</span>
                        </li>
                    )}

                    <div className={styles.projectsDropdown}>
                        {!isSidebarCollapsed && (
                            <div
                                className={styles.projectsHeader}
                                onClick={() => setIsProjectsExpanded(!isProjectsExpanded)}
                            >
                                <span>Proyectos</span>
                                <span className={`${styles.arrow} ${isProjectsExpanded ? styles.arrowDown : styles.arrowRight}`}>
                                    {isProjectsExpanded ? '⌄' : '〉'}
                                </span>
                            </div>
                        )}

                        {(!isSidebarCollapsed && isProjectsExpanded) && (
                            <div className={styles.explorerTree}>
                                {projects.map(p => (
                                    <div
                                        key={p.id}
                                        className={`${styles.treeItem} ${selectedProject?.id === p.id && activeView === 'kanban' ? styles.activeTreeItem : ''}`}
                                        onClick={() => {
                                            setSelectedProject(p);
                                            setActiveView('kanban');
                                        }}
                                    >
                                        <div className={styles.treeItemContent}>
                                            <FolderIcon className={styles.treeIcon} />
                                            <span className={styles.treeText}>{p.name}</span>
                                        </div>
                                        {user?.role === 'ADMIN' && (
                                            <button 
                                                className={styles.deleteTreeItemBtn}
                                                onClick={(e) => handleDeleteProject(e, p.id)}
                                                title="Eliminar Proyecto"
                                            >
                                                <DeleteOutlineIcon style={{ fontSize: '1rem' }} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                                <button
                                    className={styles.addTreeBtn}
                                    onClick={() => setShowProjectModal(true)}
                                >
                                    + Nuevo Proyecto
                                </button>
                            </div>
                        )}

                        {isSidebarCollapsed && (
                            <div className={styles.collapsedIcons}>
                                <div className={styles.collapsedIcon} onClick={() => {setIsSidebarCollapsed(false); setActiveView('kanban');}}>
                                    <FolderIcon />
                                </div>
                                <div className={styles.collapsedIcon} onClick={() => setActiveView('notifications')}>
                                    <NotificationsIcon />
                                </div>
                            </div>
                        )}
                    </div>

                    {!isSidebarCollapsed && (
                        <div className={styles.membersSection}>
                            <h3 className={styles.sectionTitle}>Miembros</h3>
                            <div className={styles.membersList}>
                                {members.map(m => (
                                    <div key={m.id} className={styles.memberItem}>
                                        <div className={styles.memberAvatar}>
                                            {m.name.charAt(0)}
                                        </div>
                                        <span className={styles.memberName}>{m.name}</span>
                                        {user?.role === 'ADMIN' && m.id !== user.id && (
                                            <button 
                                                className={styles.removeMemberBtn}
                                                onClick={() => handleRemoveMember(m.id)}
                                                title="Eliminar Miembro"
                                            >
                                                <PersonRemoveIcon style={{ fontSize: '1rem' }} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className={styles.sidebarFooter}>
                    {!isSidebarCollapsed && (
                        <button
                            className={styles.companyCodeBtn}
                            onClick={() => setShowCodeModal(true)}
                        >
                            Ver Código
                        </button>
                    )}
                    <button className={styles.logoutBtn} onClick={handleLogout} title="Cerrar Sesión">
                        Cerrar Sesión
                    </button>
                </div>
            </aside>

            {/* ================= MAIN ================= */}
            <main className={styles.mainContent}>
                {activeView === 'kanban' && selectedProject && (
                    <>
                        <div className={styles.topBar}>
                            <div>
                                <h1>{selectedProject.name}</h1>
                                
                            </div>
                            <button
                                className={styles.addTaskBtn}
                                onClick={() => setShowTaskModal(true)}
                            >
                                + Nueva Tarea
                            </button>
                        </div>

                        <div className={styles.kanbanBoard}>
                            {['PENDING', 'IN_PROGRESS', 'DONE'].map(status => (
                                <div
                                    key={status}
                                    className={`${styles.column} ${styles[`column-${status.toLowerCase().replace('_', '-')}`]}`}
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onDrop={(e) => handleDrop(e, status)}
                                >
                                    <div className={styles.columnHeader}>
                                        <span>{getStatusLabel(status)}</span>
                                        <span className={styles.taskCount}>
                                            {getTasksByStatus(status).length}
                                        </span>
                                    </div>

                                    <div className={styles.tasksContainer}>
                                        {getTasksByStatus(status).length === 0 ? (
                                            <div className={styles.emptyState}>
                                                <p>Arrastra tareas aquí</p>
                                            </div>
                                        ) : (
                                                    getTasksByStatus(status).map(task => (
                                                <div
                                                    key={task.id}
                                                    className={styles.taskCard}
                                                    draggable
                                                    onDragStart={(e) => handleDragStart(e, task)}
                                                    onDragEnd={handleDragEnd}
                                                    onClick={() => setSelectedTask(task)}
                                                >
                                                    <div className={styles.taskHeader}>
                                                        <h4>{task.title}</h4>
                                                        <div className={styles.taskActions}>
                                                            <span className={`${styles.badge} ${styles[task.priority?.toLowerCase()]}`}>
                                                                {task.priority}
                                                            </span>
                                                            <button 
                                                                className={styles.menuBtn}
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setActiveMenu(activeMenu === task.id ? null : task.id);
                                                                }}
                                                            >
                                                                <MoreHorizIcon />
                                                            </button>
                                                            {activeMenu === task.id && (
                                                                <div className={styles.menuDropdown}>
                                                                    <button onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setTaskToEdit(task);
                                                                        setShowTaskModal(true);
                                                                        setActiveMenu(null);
                                                                    }}>Editar</button>
                                                                    <div className={styles.menuDivider}></div>
                                                                    <button className={styles.deleteBtn} onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setTaskToDelete(task);
                                                                        setActiveMenu(null);
                                                                    }}>Eliminar</button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {task.description && (
                                                        <p className={styles.taskDescription}>{task.description}</p>
                                                    )}

                                                    {task.dueDate && (
                                                        <div className={styles.dueDate}>
                                                            <DateRangeIcon style={{ fontSize: '0.9rem', marginRight: '4px' }} />
                                                            {new Date(task.dueDate).toLocaleDateString()}
                                                        </div>
                                                    )}

                                                    {task.assignedUserId && (
                                                        <div className={styles.taskAssignment}>
                                                            <div className={styles.avatarMini}>
                                                                {members.find(m => m.id === task.assignedUserId)?.name.charAt(0) || '?'}
                                                            </div>
                                                            <span>{members.find(m => m.id === task.assignedUserId)?.name}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {activeView === 'notifications' && (
                    <div className={styles.notificationsView}>
                        <div className={styles.viewHeader}>
                            <h1>Notificaciones</h1>
                            <p>Mantente al tanto de tus tareas y solicitudes</p>
                        </div>
                        
                        <div className={styles.requestsContainer}>
                            {notifications.length === 0 ? (
                                <div className={styles.emptyRequests}>
                                    <p>No tienes notificaciones pendientes</p>
                                </div>
                            ) : (
                                notifications.map(notif => (
                                    <div 
                                        key={notif.id} 
                                        className={`${styles.requestCard} ${!notif.read ? styles.unread : ''} ${notif.type === 'TASK_ASSIGNED' ? styles.typeTask : styles.typeJoin}`}
                                        onClick={() => !notif.read && handleMarkNotificationAsRead(notif.id)}
                                    >
                                        <div className={styles.sideIndicator}></div>
                                        <div className={styles.cardMainContent}>
                                            <div className={styles.requesterInfo}>
                                                <div className={`${styles.avatarLarge} ${notif.type === 'TASK_ASSIGNED' ? styles.avatarTask : ''}`}>
                                                    {notif.type === 'TASK_ASSIGNED' ? '📋' : (notif.title.charAt(0) || 'U')}
                                                </div>
                                                <div className={styles.notifText}>
                                                    <div className={styles.notifHeader}>
                                                        <h3>{notif.title}</h3>
                                                        <span className={styles.notifTime}>
                                                            {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                    <p>{notif.message}</p>
                                                </div>
                                            </div>
                                            
                                            <div className={styles.cardActionsWrapper}>
                                                {notif.type === 'JOIN_REQUEST' && user.role === 'ADMIN' && (
                                                    <div className={styles.requestActions}>
                                                        <button 
                                                            className={styles.approveBtn}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleApproveRequest(notif.relatedId);
                                                            }}
                                                        >
                                                            Aceptar
                                                        </button>
                                                        <button 
                                                            className={styles.rejectBtn}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleRejectRequest(notif.relatedId);
                                                            }}
                                                        >
                                                            Rechazar
                                                        </button>
                                                    </div>
                                                )}

                                                <button 
                                                    className={styles.deleteNotifBtn}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDeleteNotification(notif.id);
                                                    }}
                                                    title="Eliminar notificación"
                                                >
                                                    <DeleteOutlineIcon style={{ fontSize: '1rem' }} />
                                                </button>
                                            </div>
                                        </div>
                                        
                                        {!notif.read && (
                                            <div className={styles.unreadDot} title="Nueva"></div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* Toast Notification Layer */}
                {toast && (
                    <div className={styles.toastContainer}>
                        <div className={`${styles.toast} ${toast.type === 'TASK_ASSIGNED' ? styles.toastTask : styles.toastJoin}`}>
                            <div className={styles.toastIcon}>
                                {toast.type === 'TASK_ASSIGNED' ? <AssignmentIcon /> : <NotificationsIcon />}
                            </div>
                            <div className={styles.toastContent}>
                                <strong>{toast.title}</strong>
                                <p>{toast.message}</p>
                            </div>
                            <button className={styles.toastClose} onClick={() => setToast(null)}>×</button>
                        </div>
                    </div>
                )}
            </main>

            {/* ================= MODALS ================= */}
            
            <ProjectModal 
                isOpen={showProjectModal}
                onClose={() => setShowProjectModal(false)}
                onSubmit={handleCreateProject}
            />

            <CompanyCodeModal
                isOpen={showCodeModal}
                onClose={() => setShowCodeModal(false)}
                company={company}
            />

            <TaskDetailModal
                isOpen={!!selectedTask}
                onClose={() => setSelectedTask(null)}
                task={selectedTask}
                getStatusLabel={getStatusLabel}
                members={members}
            />

            <TaskModal
                isOpen={showTaskModal}
                onClose={() => {
                    setShowTaskModal(false);
                    setTaskToEdit(null);
                }}
                onSubmit={taskToEdit ? handleUpdateTask : handleCreateTask}
                task={taskToEdit}
                members={members}
            />

            <ConfirmModal
                isOpen={!!taskToDelete}
                onClose={() => setTaskToDelete(null)}
                onConfirm={handleDeleteTask}
                title="Eliminar Tarea"
                message={`¿Estás seguro de que deseas eliminar la tarea "${taskToDelete?.title}"? Esta acción no se puede deshacer.`}
            />
        </div>
    );
};

export default Control;