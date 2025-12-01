const { useState, useEffect } = React;

function Admin() {
    const [activeTab, setActiveTab] = useState('films');
    const [films, setFilms] = useState([]);
    const [cinemas, setCinemas] = useState([]);
    const [halls, setHalls] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [shifts, setShifts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({});
    const [ticketNumber, setTicketNumber] = useState('');
    const [ticketCheckResult, setTicketCheckResult] = useState(null);
    const [salesStats, setSalesStats] = useState([]);
    const [salesGroupBy, setSalesGroupBy] = useState('film');
    const [salesDateFrom, setSalesDateFrom] = useState('');
    const [salesDateTo, setSalesDateTo] = useState('');

    useEffect(() => {
        loadData();
    }, [activeTab]);

    const loadData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'films') {
                const data = await api.getFilms();
                setFilms(data);
            } else if (activeTab === 'cinemas') {
                const data = await api.getCinemas();
                setCinemas(data);
            } else if (activeTab === 'halls') {
                const data = await api.getHalls();
                setHalls(data);
            } else if (activeTab === 'employees') {
                const data = await api.getEmployees();
                setEmployees(data);
            } else if (activeTab === 'shifts') {
                const data = await api.getShifts();
                setShifts(data);
            } else if (activeTab === 'reports') {
                const filters = {};
                if (salesDateFrom) filters.date_from = new Date(salesDateFrom).toISOString();
                if (salesDateTo) {
                    // включительно до конца дня
                    const to = new Date(salesDateTo);
                    to.setHours(23, 59, 59, 999);
                    filters.date_to = to.toISOString();
                }
                const data = await api.getSalesStats(salesGroupBy, filters);
                setSalesStats(data);
            }
        } catch (err) {
            alert('Ошибка загрузки: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setEditingItem(null);
        setFormData({});
        setShowModal(true);
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        setFormData(item);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Вы уверены, что хотите удалить этот элемент?')) return;

        try {
            if (activeTab === 'films') {
                await api.deleteFilm(id);
            } else if (activeTab === 'cinemas') {
                await api.deleteCinema(id);
            }
            loadData();
        } catch (err) {
            alert('Ошибка удаления: ' + err.message);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (activeTab === 'films') {
                if (editingItem) {
                    await api.updateFilm(editingItem.id, formData);
                } else {
                    await api.createFilm(formData);
                }
            } else if (activeTab === 'cinemas') {
                if (editingItem) {
                    await api.updateCinema(editingItem.id, formData);
                } else {
                    await api.createCinema(formData);
                }
            } else if (activeTab === 'halls') {
                if (!editingItem) {
                    await api.createHall(formData);
                }
            } else if (activeTab === 'employees') {
                if (editingItem) {
                    await api.updateEmployee(editingItem.id, formData);
                } else {
                    await api.createEmployee(formData);
                }
            } else if (activeTab === 'shifts') {
                if (!editingItem) {
                    await api.createShift(formData);
                }
            }
            setShowModal(false);
            loadData();
        } catch (err) {
            alert('Ошибка сохранения: ' + err.message);
        }
    };

    const renderFilmsTab = () => (
        <div>
            <div className="card-header">
                <h2 className="card-title">Управление фильмами</h2>
                <button className="btn btn-primary" onClick={handleCreate}>
                    <i className="fas fa-plus"></i> Добавить фильм
                </button>
            </div>
            {loading ? (
                <div className="loading">
                    <div className="spinner"></div>
                </div>
            ) : (
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Название</th>
                            <th>Жанр</th>
                            <th>Длительность</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {films.map((film) => (
                            <tr key={film.id}>
                                <td>{film.id}</td>
                                <td>{film.title}</td>
                                <td>{film.genre}</td>
                                <td>{film.duration_minutes} мин</td>
                                <td>
                                    <button
                                        className="btn btn-secondary"
                                        onClick={() => handleEdit(film)}
                                        style={{ marginRight: '0.5rem' }}
                                    >
                                        Изменить
                                    </button>
                                    <button
                                        className="btn btn-danger"
                                        onClick={() => handleDelete(film.id)}
                                    >
                                        Удалить
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );

    const renderCinemasTab = () => (
        <div>
            <div className="card-header">
                <h2 className="card-title">Управление кинотеатрами</h2>
                <button className="btn btn-primary" onClick={handleCreate}>
                    <i className="fas fa-plus"></i> Добавить кинотеатр
                </button>
            </div>
            {loading ? (
                <div className="loading">
                    <div className="spinner"></div>
                </div>
            ) : (
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Название</th>
                            <th>Адрес</th>
                            <th>Телефон</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {cinemas.map((cinema) => (
                            <tr key={cinema.id}>
                                <td>{cinema.id}</td>
                                <td>{cinema.name}</td>
                                <td>{cinema.address}</td>
                                <td>{cinema.phone || '-'}</td>
                                <td>
                                    <button
                                        className="btn btn-secondary"
                                        onClick={() => handleEdit(cinema)}
                                        style={{ marginRight: '0.5rem' }}
                                    >
                                        Изменить
                                    </button>
                                    <button
                                        className="btn btn-danger"
                                        onClick={() => handleDelete(cinema.id)}
                                    >
                                        Удалить
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );

    const renderHallsTab = () => (
        <div>
            <div className="card-header">
                <h2 className="card-title">Управление залами</h2>
                <button className="btn btn-primary" onClick={handleCreate}>
                    <i className="fas fa-plus"></i> Добавить зал
                </button>
            </div>
            {loading ? (
                <div className="loading">
                    <div className="spinner"></div>
                </div>
            ) : (
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Кинотеатр</th>
                            <th>Номер зала</th>
                            <th>Количество мест</th>
                            <th>Тип зала</th>
                        </tr>
                    </thead>
                    <tbody>
                        {halls.map((hall) => (
                            <tr key={hall.id}>
                                <td>{hall.id}</td>
                                <td>{hall.cinema_id}</td>
                                <td>{hall.number}</td>
                                <td>{hall.seats_count}</td>
                                <td>{hall.hall_type}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );

    const renderEmployeesTab = () => (
        <div>
            <div className="card-header">
                <h2 className="card-title">Сотрудники</h2>
                <button className="btn btn-primary" onClick={handleCreate}>
                    <i className="fas fa-plus"></i> Добавить сотрудника
                </button>
            </div>
            {loading ? (
                <div className="loading">
                    <div className="spinner"></div>
                </div>
            ) : (
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>ФИО</th>
                            <th>Телефон</th>
                            <th>Роль</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {employees.map((emp) => (
                            <tr key={emp.id}>
                                <td>{emp.id}</td>
                                <td>{emp.full_name}</td>
                                <td>{emp.phone || '-'}</td>
                                <td>{emp.role}</td>
                                <td>
                                    <button
                                        className="btn btn-secondary"
                                        onClick={() => handleEdit(emp)}
                                        style={{ marginRight: '0.5rem' }}
                                    >
                                        Изменить
                                    </button>
                                    <button
                                        className="btn btn-danger"
                                        onClick={() => handleDelete(emp.id)}
                                    >
                                        Удалить
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );

    const renderShiftsTab = () => (
        <div>
            <div className="card-header">
                <h2 className="card-title">Смены сотрудников</h2>
                <button className="btn btn-primary" onClick={handleCreate}>
                    <i className="fas fa-plus"></i> Запланировать смену
                </button>
            </div>
            {loading ? (
                <div className="loading">
                    <div className="spinner"></div>
                </div>
            ) : (
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>ID сотрудника</th>
                            <th>Начало смены</th>
                            <th>Конец смены</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shifts.map((sh) => (
                            <tr key={sh.id}>
                                <td>{sh.id}</td>
                                <td>{sh.employee_id}</td>
                                <td>{new Date(sh.start_time).toLocaleString('ru-RU')}</td>
                                <td>{new Date(sh.end_time).toLocaleString('ru-RU')}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );

    const renderTicketValidationTab = () => (
        <div>
            <div className="card-header">
                <h2 className="card-title">Проверка билетов</h2>
            </div>
            <div className="form-group">
                <label className="form-label">Номер билета</label>
                <input
                    type="text"
                    className="form-control"
                    value={ticketNumber}
                    onChange={(e) => setTicketNumber(e.target.value)}
                    placeholder="Введите номер билета"
                />
            </div>
            <button
                className="btn btn-primary"
                onClick={async () => {
                    if (!ticketNumber.trim()) return;
                    try {
                        const result = await api.validateTicket(ticketNumber.trim());
                        setTicketCheckResult(result);
                    } catch (err) {
                        alert('Ошибка проверки билета: ' + err.message);
                    }
                }}
            >
                Проверить
            </button>

            {ticketCheckResult && (
                <div className="mt-2">
                    {ticketCheckResult.valid ? (
                        <div className="alert alert-success">
                            Билет действителен. Сеанс ID: {ticketCheckResult.session_id}, зал: {ticketCheckResult.hall_id}
                        </div>
                    ) : (
                        <div className="alert alert-error">Билет недействителен</div>
                    )}
                </div>
            )}
        </div>
    );

    const renderReportsTab = () => (
        <div>
            <div className="card-header">
                <h2 className="card-title">Статистика продаж</h2>
            </div>
            <div className="d-flex gap-2 mb-2" style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <div className="form-group">
                    <label className="form-label">Дата с</label>
                    <input
                        type="date"
                        className="form-control"
                        value={salesDateFrom}
                        onChange={(e) => setSalesDateFrom(e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label className="form-label">Дата по</label>
                    <input
                        type="date"
                        className="form-control"
                        value={salesDateTo}
                        onChange={(e) => setSalesDateTo(e.target.value)}
                    />
                </div>
                <button
                    className="btn btn-secondary"
                    onClick={loadData}
                >
                    Применить фильтр
                </button>
                <button
                    className={`btn ${salesGroupBy === 'film' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={async () => {
                        setSalesGroupBy('film');
                        try {
                            const filters = {};
                            if (salesDateFrom) filters.date_from = new Date(salesDateFrom).toISOString();
                            if (salesDateTo) {
                                const to = new Date(salesDateTo);
                                to.setHours(23, 59, 59, 999);
                                filters.date_to = to.toISOString();
                            }
                            const data = await api.getSalesStats('film', filters);
                            setSalesStats(data);
                        } catch (err) {
                            alert('Ошибка загрузки статистики: ' + err.message);
                        }
                    }}
                >
                    По фильмам
                </button>
                <button
                    className={`btn ${salesGroupBy === 'cinema' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={async () => {
                        setSalesGroupBy('cinema');
                        try {
                            const filters = {};
                            if (salesDateFrom) filters.date_from = new Date(salesDateFrom).toISOString();
                            if (salesDateTo) {
                                const to = new Date(salesDateTo);
                                to.setHours(23, 59, 59, 999);
                                filters.date_to = to.toISOString();
                            }
                            const data = await api.getSalesStats('cinema', filters);
                            setSalesStats(data);
                        } catch (err) {
                            alert('Ошибка загрузки статистики: ' + err.message);
                        }
                    }}
                >
                    По кинотеатрам
                </button>
            </div>

            {loading ? (
                <div className="loading">
                    <div className="spinner"></div>
                </div>
            ) : (
                <table className="table">
                    <thead>
                        <tr>
                            <th>{salesGroupBy === 'film' ? 'Фильм' : 'Кинотеатр'}</th>
                            <th>Выручка (₽)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {salesStats.map((row, idx) => (
                            <tr key={idx}>
                                <td>
                                    {salesGroupBy === 'film'
                                        ? row.film
                                        : row.cinema}
                                </td>
                                <td>{Number(row.total).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );

    const renderModal = () => {
        if (!showModal) return null;

        let fields = [];
        if (activeTab === 'films') {
            fields = [
                { name: 'title', label: 'Название', type: 'text', required: true },
                { name: 'genre', label: 'Жанр', type: 'text', required: true },
                { name: 'duration_minutes', label: 'Длительность (минут)', type: 'number', required: true },
            ];
        } else if (activeTab === 'cinemas') {
            fields = [
                { name: 'name', label: 'Название', type: 'text', required: true },
                { name: 'address', label: 'Адрес', type: 'text', required: true },
                { name: 'phone', label: 'Телефон', type: 'text', required: false },
                { name: 'admin_full_name', label: 'Администратор', type: 'text', required: false },
            ];
        } else if (activeTab === 'halls') {
            fields = [
                { name: 'cinema_id', label: 'ID Кинотеатра', type: 'number', required: true },
                { name: 'number', label: 'Номер зала', type: 'number', required: true },
                { name: 'seats_count', label: 'Количество мест', type: 'number', required: true },
                { name: 'hall_type', label: 'Тип зала', type: 'text', required: true },
            ];
        } else if (activeTab === 'employees') {
            fields = [
                { name: 'full_name', label: 'ФИО', type: 'text', required: true },
                { name: 'phone', label: 'Телефон', type: 'text', required: false },
                { name: 'role', label: 'Роль (admin/cashier/controller)', type: 'text', required: true },
            ];
        } else if (activeTab === 'shifts') {
            fields = [
                { name: 'employee_id', label: 'ID сотрудника', type: 'number', required: true },
                { name: 'start_time', label: 'Начало смены (ISO)', type: 'text', required: true },
                { name: 'end_time', label: 'Конец смены (ISO)', type: 'text', required: true },
            ];
        }

        return (
            <div className="modal-overlay" onClick={() => setShowModal(false)}>
                <div className="modal" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-header">
                        <h2 className="modal-title">
                            {editingItem ? 'Редактировать' : 'Создать'}
                        </h2>
                        <button
                            className="modal-close"
                            onClick={() => setShowModal(false)}
                        >
                            &times;
                        </button>
                    </div>
                    <form onSubmit={handleSubmit}>
                        {fields.map((field) => (
                            <div key={field.name} className="form-group">
                                <label className="form-label">{field.label}</label>
                                <input
                                    type={field.type}
                                    className="form-control"
                                    name={field.name}
                                    value={formData[field.name] || ''}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            [field.name]:
                                                field.type === 'number'
                                                    ? Number(e.target.value)
                                                    : e.target.value,
                                        })
                                    }
                                    required={field.required}
                                />
                            </div>
                        ))}
                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => setShowModal(false)}
                            >
                                Отмена
                            </button>
                            <button type="submit" className="btn btn-primary">
                                Сохранить
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    };

    return (
        <div>
            <div className="card">
                <div style={{ display: 'flex', gap: '1rem', borderBottom: '2px solid #f0f0f0', marginBottom: '1rem', flexWrap: 'wrap' }}>
                    <button
                        className={`btn ${activeTab === 'films' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActiveTab('films')}
                    >
                        Фильмы
                    </button>
                    <button
                        className={`btn ${activeTab === 'cinemas' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActiveTab('cinemas')}
                    >
                        Кинотеатры
                    </button>
                    <button
                        className={`btn ${activeTab === 'halls' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActiveTab('halls')}
                    >
                        Залы
                    </button>
                    <button
                        className={`btn ${activeTab === 'employees' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActiveTab('employees')}
                    >
                        Сотрудники
                    </button>
                    <button
                        className={`btn ${activeTab === 'shifts' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActiveTab('shifts')}
                    >
                        Смены
                    </button>
                    <button
                        className={`btn ${activeTab === 'validate' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActiveTab('validate')}
                    >
                        Проверка билетов
                    </button>
                    <button
                        className={`btn ${activeTab === 'reports' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActiveTab('reports')}
                    >
                        Статистика
                    </button>
                </div>
                {activeTab === 'films' && renderFilmsTab()}
                {activeTab === 'cinemas' && renderCinemasTab()}
                {activeTab === 'halls' && renderHallsTab()}
                {activeTab === 'employees' && renderEmployeesTab()}
                {activeTab === 'shifts' && renderShiftsTab()}
                {activeTab === 'validate' && renderTicketValidationTab()}
                {activeTab === 'reports' && renderReportsTab()}
            </div>
            {renderModal()}
        </div>
    );
}

