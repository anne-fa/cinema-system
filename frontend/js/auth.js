const { useState, useEffect, useContext, createContext } = React;

// Контекст для управления авторизацией
const AuthContext = createContext(null);

// Провайдер авторизации
function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Попытка восстановить пользователя из токена
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const token = api.getToken();
        if (token) {
            try {
                const userData = await api.getCurrentUser();
                setUser(userData);
            } catch {
                api.setToken(null);
            }
        }
        setLoading(false);
    };

    const login = async (email, password) => {
        try {
            await api.login(email, password);
            const userData = await api.getCurrentUser();
            setUser(userData);
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const register = async (userData) => {
        try {
            await api.register(userData);
            // После регистрации автоматически логинимся
            return await login(userData.email, userData.password);
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const logout = () => {
        api.setToken(null);
        setUser(null);
    };

    const isAdmin = () => {
        return user && (user.role === 'admin' || user.role === 'cashier');
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin, checkAuth }}>
            {children}
        </AuthContext.Provider>
    );
}

// Хук для использования авторизации
function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
}

// Компонент входа/регистрации
function AuthModal({ onClose }) {
    const { login, register } = useAuth();
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        full_name: '',
        phone: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // Валидация email перед отправкой
        if (!isLogin) {
            const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
            if (!emailPattern.test(formData.email)) {
                setError('Введите корректный email адрес');
                setLoading(false);
                return;
            }
        }

        try {
            let result;
            if (isLogin) {
                result = await login(formData.email, formData.password);
            } else {
                result = await register(formData);
            }

            if (result.success) {
                onClose();
            } else {
                setError(result.error || 'Ошибка авторизации');
            }
        } catch (err) {
            // Улучшаем сообщения об ошибках
            let errorMessage = err.message || 'Произошла ошибка';
            
            // Обрабатываем ошибки валидации Pydantic
            if (errorMessage.includes('value_error') || errorMessage.includes('validation_error')) {
                errorMessage = 'Проверьте правильность заполнения всех полей';
            }
            
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">{isLogin ? 'Вход' : 'Регистрация'}</h2>
                    <button className="modal-close" onClick={onClose}>&times;</button>
                </div>
                
                {error && <div className="alert alert-error">{error}</div>}
                
                <form onSubmit={handleSubmit}>
                    {!isLogin && (
                        <div className="form-group">
                            <label className="form-label">Полное имя</label>
                            <input
                                type="text"
                                className="form-control"
                                name="full_name"
                                value={formData.full_name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    )}
                    
                    {!isLogin && (
                        <div className="form-group">
                            <label className="form-label">Телефон (опционально)</label>
                            <input
                                type="tel"
                                className="form-control"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                            />
                        </div>
                    )}
                    
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            className="form-control"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
                            title="Введите корректный email адрес (например: user@example.com)"
                        />
                    </div>
                    
                    <div className="form-group">
                        <label className="form-label">Пароль</label>
                        <input
                            type="password"
                            className="form-control"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            minLength={6}
                        />
                    </div>
                    
                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => {
                                setIsLogin(!isLogin);
                                setError('');
                            }}
                        >
                            {isLogin ? 'Регистрация' : 'Вход'}
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Загрузка...' : (isLogin ? 'Войти' : 'Зарегистрироваться')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

