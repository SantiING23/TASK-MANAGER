import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { boardService, taskService, userService } from '../services';
import styles from './BoardView.module.css';

const BoardView = () => {
  const { boardId } = useParams();
  const navigate = useNavigate();

  const [board, setBoard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [selectedColumn, setSelectedColumn] = useState(null);

  useEffect(() => {
    loadBoardData();
  }, [boardId]);

  const loadBoardData = async () => {
    try {
      setLoading(true);
      const [boardData, usersData] = await Promise.all([
        boardService.getById(boardId),
        userService.getAll(),
      ]);
      
      setBoard(boardData);
      setUsers(usersData);
      
      // Cargar las  tareas del proyecto
      if (boardData.projectId) {
        const tasksData = await taskService.getAll({ projectId: boardData.projectId });
        setTasks(tasksData);
      }
    } catch (err) {
      setError('Error al cargar el tablero');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getTasksByColumn = (columnId) => {
    return tasks.filter(task => task.columnId === columnId);
  };

  const handleCreateTask = (columnId) => {
    setSelectedColumn(columnId);
    setShowTaskModal(true);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'ALTA': return '#ef4444';
      case 'MEDIA': return '#f59e0b';
      case 'BAJA': return '#10b981';
      default: return '#6b7280';
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Cargando tablero...</div>
      </div>
    );
  }

  if (error || !board) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>{error || 'Tablero no encontrado'}</div>
        <button onClick={() => navigate('/dashboard')} className={styles.btnPrimary}>
          Volver al Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <button onClick={() => navigate('/dashboard')} className={styles.btnBack}>
            ← Volver
          </button>
          <div>
            <h1>{board.name}</h1>
            <p className={styles.projectName}>Proyecto: {board.projectName}</p>
          </div>
        </div>
      </div>

      <div className={styles.boardContainer}>
        {board.columns && board.columns.length > 0 ? (
          <div className={styles.columnsGrid}>
            {board.columns.map((column) => (
              <div key={column.id} className={styles.column}>
                <div className={styles.columnHeader}>
                  <h3>{column.name}</h3>
                  <span className={styles.taskCount}>
                    {getTasksByColumn(column.id).length}
                  </span>
                </div>

                <button
                  onClick={() => handleCreateTask(column.id)}
                  className={styles.btnAddTask}
                >
                  + Nueva Tarea
                </button>

                <div className={styles.tasksList}>
                  {getTasksByColumn(column.id).map((task) => (
                    <div key={task.id} className={styles.taskCard}>
                      <div className={styles.taskHeader}>
                        <span className={styles.taskId}>{task.taskId}</span>
                        <span
                          className={styles.priorityBadge}
                          style={{ background: getPriorityColor(task.priority) }}
                        >
                          {task.priority}
                        </span>
                      </div>
                      
                      <h4 className={styles.taskTitle}>{task.title}</h4>
                      
                      {task.description && (
                        <p className={styles.taskDescription}>
                          {task.description.length > 100
                            ? `${task.description.substring(0, 100)}...`
                            : task.description}
                        </p>
                      )}

                      <div className={styles.taskFooter}>
                        <div className={styles.assignee}>
                          <span className={styles.avatar}>
                            {task.assignedUserName?.charAt(0) || '?'}
                          </span>
                          <span>{task.assignedUserName || 'Sin asignar'}</span>
                        </div>
                        
                        {task.dueDate && (
                          <div className={styles.dueDate}>
                            📅 {new Date(task.dueDate).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {getTasksByColumn(column.id).length === 0 && (
                    <div className={styles.emptyColumn}>
                      <p>No hay tareas en esta columna</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.emptyBoard}>
            <p>Este tablero no tiene columnas configuradas</p>
          </div>
        )}
      </div>

      {showTaskModal && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <h2>Crear Nueva Tarea</h2>
            <p>Funcionalidad de creación de tareas próximamente...</p>
            <button
              onClick={() => setShowTaskModal(false)}
              className={styles.btnPrimary}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BoardView;
