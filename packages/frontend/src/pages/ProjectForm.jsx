import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { projectService } from '../services';
import styles from './ProjectForm.module.css';

const ProjectForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    name: '',
    key: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingProject, setLoadingProject] = useState(false);

  useEffect(() => {
    if (isEdit) {
      loadProject();
    }
  }, [id]);

  const loadProject = async () => {
    try {
      setLoadingProject(true);
      const data = await projectService.getById(id);
      setFormData({
        name: data.name,
        key: data.key,
        description: data.description || '',
      });
    } catch (err) {
      setError('Error al cargar el proyecto');
    } finally {
      setLoadingProject(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Convertir key a mayúsculas automáticamente
    if (name === 'key') {
      setFormData({ ...formData, [name]: value.toUpperCase() });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isEdit) {
        await projectService.update(id, {
          name: formData.name,
          description: formData.description,
        });
      } else {
        await projectService.create(formData);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message || 
        `Error al ${isEdit ? 'actualizar' : 'crear'} el proyecto`
      );
    } finally {
      setLoading(false);
    }
  };

  if (loadingProject) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Cargando proyecto...</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.formCard}>
        <div className={styles.header}>
          <h1>{isEdit ? 'Editar Proyecto' : 'Nuevo Proyecto'}</h1>
          <button onClick={() => navigate('/dashboard')} className={styles.btnBack}>
            ← Volver
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label htmlFor="name">Nombre del Proyecto *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Sistema de Ventas"
              required
              maxLength={100}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="key">
              Clave del Proyecto * 
              <span className={styles.hint}>(2-10 letras mayúsculas, ej: VENT)</span>
            </label>
            <input
              type="text"
              id="key"
              name="key"
              value={formData.key}
              onChange={handleChange}
              placeholder="VENT"
              required
              pattern="[A-Z]{2,10}"
              minLength={2}
              maxLength={10}
              disabled={isEdit} // No se puede cambiar la clave en edición
            />
            {isEdit && (
              <small className={styles.warning}>
                La clave no se puede modificar una vez creado el proyecto
              </small>
            )}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="description">Descripción</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe el objetivo del proyecto..."
              rows={4}
              maxLength={500}
            />
            <small className={styles.charCount}>
              {formData.description.length}/500 caracteres
            </small>
          </div>

          {error && <div className={styles.errorMessage}>{error}</div>}

          <div className={styles.actions}>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className={styles.btnSecondary}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className={styles.btnPrimary}
            >
              {loading 
                ? (isEdit ? 'Actualizando...' : 'Creando...') 
                : (isEdit ? 'Actualizar Proyecto' : 'Crear Proyecto')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectForm;
