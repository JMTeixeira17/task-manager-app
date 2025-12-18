import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import TaskModal from '../components/TaskModal';
import ConfirmModal from '../components/ConfirmModal';

export default function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [priorityFilter, setPriorityFilter] = useState('ALL');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [taskToDelete, setTaskToDelete] = useState(null);

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const response = await api.get('/tasks');
            setTasks(response.data);
        } catch (err) {
            setError('Error al cargar las tareas');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleCreateTask = () => {
        setEditingTask(null);
        setIsModalOpen(true);
    };

    const handleEditTask = (task) => {
        setEditingTask(task);
        setIsModalOpen(true);
    };

    const handleSaveTask = async (taskData) => {
        try {
            if (editingTask) {
                const response = await api.put(`/tasks/${editingTask.id}`, taskData);
                setTasks(tasks.map((t) => (t.id === editingTask.id ? response.data : t)));
            } else {
                const response = await api.post('/tasks', taskData);
                setTasks([response.data, ...tasks]);
            }
            setIsModalOpen(false);
            setEditingTask(null);
        } catch (err) {
            setError('Error al guardar la tarea');
        }
    };

    const handleDeleteClick = (task) => {
        setTaskToDelete(task);
        setIsConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!taskToDelete) return;
        try {
            await api.delete(`/tasks/${taskToDelete.id}`);
            setTasks(tasks.filter((t) => t.id !== taskToDelete.id));
        } catch (err) {
            setError('Error al eliminar la tarea');
        } finally {
            setIsConfirmOpen(false);
            setTaskToDelete(null);
        }
    };

    const filteredTasks = tasks.filter((task) => {
        const matchesSearch =
            task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (task.description && task.description.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesStatus = statusFilter === 'ALL' || task.status === statusFilter;
        const matchesPriority = priorityFilter === 'ALL' || task.priority === priorityFilter;
        return matchesSearch && matchesStatus && matchesPriority;
    });

    const getStatusLabel = (status) => {
        const labels = { PENDING: 'Pendiente', IN_PROGRESS: 'En Progreso', COMPLETED: 'Completada' };
        return labels[status] || status;
    };

    const getStatusClass = (status) => {
        const classes = { PENDING: 'pending', IN_PROGRESS: 'in-progress', COMPLETED: 'completed' };
        return classes[status] || '';
    };

    const getPriorityLabel = (priority) => {
        const labels = { LOW: 'Baja', MEDIUM: 'Media', HIGH: 'Alta' };
        return labels[priority] || priority;
    };

    const getPriorityClass = (priority) => {
        return priority.toLowerCase();
    };

    if (loading) {
        return (
            <div className="auth-container">
                <div className="auth-card" style={{ textAlign: 'center' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '2rem', color: 'var(--primary)' }}>
                        hourglass_empty
                    </span>
                    <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Cargando tareas...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="app-container">
            <header className="header">
                <div className="header-content">
                    <div className="logo">
                        <div className="logo-icon">
                            <span className="material-symbols-outlined">task_alt</span>
                        </div>
                        <span className="logo-text">Gestor de Tareas</span>
                    </div>
                    <button className="logout-btn" onClick={handleLogout}>
                        <span className="material-symbols-outlined">logout</span>
                        <span>Cerrar Sesión</span>
                    </button>
                </div>
            </header>

            <main className="main-content">
                <div className="container">
                    <div className="card">
                        <div className="card-header">
                            <div>
                                <h2 className="card-title">Mis Tareas</h2>
                                <p className="card-subtitle">Bienvenido, {user?.name}</p>
                            </div>
                            <button className="btn btn-primary" onClick={handleCreateTask}>
                                <span className="material-symbols-outlined">add</span>
                                <span>Nueva Tarea</span>
                            </button>
                        </div>

                        <div className="filters-section">
                            <div className="search-input">
                                <span className="material-symbols-outlined icon">search</span>
                                <input
                                    type="text"
                                    placeholder="Buscar tareas..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>

                            <select
                                className="filter-select"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="ALL">Todos los Estados</option>
                                <option value="PENDING">Pendiente</option>
                                <option value="IN_PROGRESS">En Progreso</option>
                                <option value="COMPLETED">Completada</option>
                            </select>

                            <select
                                className="filter-select"
                                value={priorityFilter}
                                onChange={(e) => setPriorityFilter(e.target.value)}
                            >
                                <option value="ALL">Todas las Prioridades</option>
                                <option value="HIGH">Alta</option>
                                <option value="MEDIUM">Media</option>
                                <option value="LOW">Baja</option>
                            </select>
                        </div>

                        {error && <div className="error-message" style={{ margin: '1rem 2rem' }}>{error}</div>}

                        <div className="task-list">
                            {filteredTasks.length === 0 ? (
                                <div className="empty-state">
                                    <span className="material-symbols-outlined icon">inbox</span>
                                    <h3>No se encontraron tareas</h3>
                                    <p>Crea tu primera tarea para comenzar</p>
                                    <button className="btn btn-primary" onClick={handleCreateTask}>
                                        <span className="material-symbols-outlined">add</span>
                                        <span>Nueva Tarea</span>
                                    </button>
                                </div>
                            ) : (
                                filteredTasks.map((task) => (
                                    <div key={task.id} className="task-item">
                                        <div className={`task-priority-indicator ${getPriorityClass(task.priority)}`} />
                                        <div className="task-content">
                                            <div className="task-title">{task.title}</div>
                                            {task.description && <div className="task-description">{task.description}</div>}
                                        </div>
                                        <div className="task-meta">
                                            <span className={`priority-badge ${getPriorityClass(task.priority)}`}>
                                                {getPriorityLabel(task.priority)}
                                            </span>
                                            <span className={`task-badge ${getStatusClass(task.status)}`}>
                                                {getStatusLabel(task.status)}
                                            </span>
                                        </div>
                                        <div className="task-actions">
                                            <button className="btn btn-ghost" onClick={() => handleEditTask(task)} title="Editar">
                                                <span className="material-symbols-outlined">edit</span>
                                            </button>
                                            <button className="btn btn-ghost danger" onClick={() => handleDeleteClick(task)} title="Eliminar">
                                                <span className="material-symbols-outlined">delete</span>
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </main>

            <TaskModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setEditingTask(null);
                }}
                onSave={handleSaveTask}
                task={editingTask}
            />

            <ConfirmModal
                isOpen={isConfirmOpen}
                onClose={() => {
                    setIsConfirmOpen(false);
                    setTaskToDelete(null);
                }}
                onConfirm={handleConfirmDelete}
                title="Eliminar Tarea"
                message={`¿Estás seguro de que deseas eliminar la tarea "${taskToDelete?.title}"? Esta acción no se puede deshacer.`}
            />
        </div>
    );
}
