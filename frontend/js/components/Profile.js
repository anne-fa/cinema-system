const { useState, useEffect } = React;

function Profile() {
    const { user, checkAuth } = useAuth();
    const [formData, setFormData] = useState({
        full_name: '',
        phone: '',
        email: '',
        role: '',
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            setLoading(true);
            const data = await api.getCurrentUser();
            if (data) {
                setFormData({
                    full_name: data.full_name || '',
                    phone: data.phone || '',
                    email: data.email || '',
                    role: data.role || '',
                });
            }
            setError('');
        } catch (err) {
            setError('Не удалось загрузить профиль: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSaving(true);
        try {
            await api.updateMe({
                full_name: formData.full_name,
                phone: formData.phone,
            });
            setSuccess('Профиль успешно обновлён');
            await checkAuth();
        } catch (err) {
            setError('Не удалось сохранить профиль: ' + err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                <p>Загрузка профиля...</p>
            </div>
        );
    }

    return (
        <div>
            <div className="card-header">
                <h2 className="card-title">Профиль</h2>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <form onSubmit={handleSubmit}>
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

                <div className="form-group">
                    <label className="form-label">Телефон</label>
                    <input
                        type="tel"
                        className="form-control"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Email (нельзя изменить)</label>
                    <input
                        type="email"
                        className="form-control"
                        name="email"
                        value={formData.email}
                        disabled
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Роль</label>
                    <input
                        type="text"
                        className="form-control"
                        name="role"
                        value={formData.role}
                        disabled
                    />
                </div>

                <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Сохранение...' : 'Сохранить изменения'}
                </button>
            </form>
        </div>
    );
}


