import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { companyService } from '../services';
import styles from './Dashboard.module.css';
import CreateCompanyModal from '../components/modals/CreateCompanyModal';
import JoinCompanyModal from '../components/modals/JoinCompanyModal';
import AddBusinessIcon from '@mui/icons-material/AddBusiness';
import GroupAddIcon from '@mui/icons-material/GroupAdd';

const Dashboard = () => {
    const { user, logout, refreshUser } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user?.companyId) {
            navigate(`/control/${user.companyId}`);
        }
    }, [user, navigate]);
    
    // Modal states
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleCreateSubmit = async (formData) => {
        setLoading(true);
        setError('');
        try {
            const company = await companyService.create({
                ...formData,
                employeeCount: parseInt(formData.employeeCount),
                creatorId: user.id
            });
            await refreshUser();
            navigate(`/control/${company.id}`, { state: { company } });
        } catch (err) {
            setError('Error al crear la compañía. Intenta nuevamente.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleJoinSubmit = async (code) => {
        setLoading(true);
        setError('');
        try {
            await companyService.requestJoin(user.id, code);
            alert('¡Solicitud enviada! El dueño de la empresa deberá aceptarla.');
            setShowJoinModal(false);
        } catch (err) {
            setError(err.response?.data?.message || 'Error al enviar solicitud. Verifica el código.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.dashboardContainer}>
            <header className={styles.dashboardHeader}>
                <div className={styles.headerContent}>
                    <h1>Task Master</h1>
                    <div className={styles.userInfo}>
                        <span>Hola, {user?.name || 'Usuario'}</span>
                        <button onClick={handleLogout} className={styles.btnLogout}>
                            Cerrar Sesión
                        </button>
                    </div>
                </div>
            </header>

            <main className={styles.dashboardMain}>
                <div className={styles.cardsContainer}>
                    {/* Card 1: Create Company */}
                    <div className={styles.actionCard} onClick={() => setShowCreateModal(true)}>
                        <div className={styles.cardIcon}>
                            <AddBusinessIcon fontSize="large" />
                        </div>
                        <h2>Crear Compañía</h2>
                        <p>Registra tu empresa, gestiona proyectos y agrega empleados.</p>
                    </div>

                    {/* Card 2: Join Company */}
                    <div className={styles.actionCard} onClick={() => setShowJoinModal(true)}>
                        <div className={styles.cardIcon}>
                            <GroupAddIcon fontSize="large" />
                        </div>
                        <h2>Unirse a Compañía</h2>
                        <p>Ingresa con un código de invitación y colabora con tu equipo.</p>
                    </div>
                </div>
            </main>

            {/* ================= MODALS ================= */}

            <CreateCompanyModal 
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSubmit={handleCreateSubmit}
                loading={loading}
                error={error}
            />

            <JoinCompanyModal
                isOpen={showJoinModal}
                onClose={() => setShowJoinModal(false)}
                onSubmit={handleJoinSubmit}
                loading={loading}
                error={error}
            />
        </div>
    );
};

export default Dashboard;
