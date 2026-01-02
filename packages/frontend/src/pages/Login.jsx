import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services';
import styles from './Login.module.css';

const Login = () => {
  const [activeTab, setActiveTab] = useState('login'); //
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLoginChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleRegisterChange = (e) => {
    setRegisterData({ ...registerData, [e.target.name]: e.target.value });
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await login(loginData.email, loginData.password);
      if (response.user.companyId) {
        navigate(`/control/${response.user.companyId}`);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error al iniciar sesión. Verifica tus credenciales.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validaciones
    if (registerData.password !== registerData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (registerData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setLoading(true);

    try {

      await authService.register({
        name: registerData.name,
        email: registerData.email,
        password: registerData.password,
      });

      setSuccess('¡Cuenta creada exitosamente! Ahora puedes iniciar sesión.');

      setTimeout(() => {
        setRegisterData({ name: '', email: '', password: '', confirmPassword: '' });
        setActiveTab('login');
        setSuccess('');
      }, 2000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Error al registrar usuario. El email podría estar en uso.'
      );
    } finally {
      setLoading(false);
    }
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setError('');
    setSuccess('');
  };

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginCard}>
        <h1>Task Manager</h1>
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === 'login' ? styles.activeTab : ''}`}
            onClick={() => switchTab('login')}
          >
            Iniciar Sesión
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'register' ? styles.activeTab : ''}`}
            onClick={() => switchTab('register')}
          >
            Registrarse
          </button>
        </div>

        {/* Login Form */}
        {activeTab === 'login' && (
          <form onSubmit={handleLoginSubmit}>
            <div className={styles.formGroup}>
              <label htmlFor="login-email">Email</label>
              <input
                type="email"
                id="login-email"
                name="email"
                value={loginData.email}
                onChange={handleLoginChange}
                placeholder="usuario@ejemplo.com"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="login-password">Contraseña</label>
              <input
                type="password"
                id="login-password"
                name="password"
                value={loginData.password}
                onChange={handleLoginChange}
                placeholder="••••••••"
                required
              />
            </div>

            {error && <div className={styles.errorMessage}>{error}</div>}

            <button type="submit" disabled={loading} className={styles.btnPrimary}>
              {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </button>
          </form>
        )}

        {/* Register Form */}
        {activeTab === 'register' && (
          <form onSubmit={handleRegisterSubmit}>
            <div className={styles.formGroup}>
              <label htmlFor="register-name">Nombre Completo</label>
              <input
                type="text"
                id="register-name"
                name="name"
                value={registerData.name}
                onChange={handleRegisterChange}
                placeholder="Juan Pérez"
                required
                minLength={2}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="register-email">Email</label>
              <input
                type="email"
                id="register-email"
                name="email"
                value={registerData.email}
                onChange={handleRegisterChange}
                placeholder="usuario@ejemplo.com"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="register-password">Contraseña</label>
              <input
                type="password"
                id="register-password"
                name="password"
                value={registerData.password}
                onChange={handleRegisterChange}
                placeholder="••••••••"
                required
                minLength={6}
              />
              <small className={styles.hint}>Mínimo 6 caracteres</small>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="register-confirm">Confirmar Contraseña</label>
              <input
                type="password"
                id="register-confirm"
                name="confirmPassword"
                value={registerData.confirmPassword}
                onChange={handleRegisterChange}
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>

            {error && <div className={styles.errorMessage}>{error}</div>}
            {success && <div className={styles.successMessage}>{success}</div>}

            <button type="submit" disabled={loading} className={styles.btnPrimary}>
              {loading ? 'Registrando...' : 'Crear Cuenta'}
            </button>
          </form>
        )}


      </div>
    </div>
  );
};

export default Login;
