const { useState, useEffect } = React;

function Admin() {
    const [activeTab, setActiveTab] = useState('films');
    const [films, setFilms] = useState([]);
    const [cinemas, setCinemas] = useState([]);
    const [halls, setHalls] = useState([]);
    const [sessions, setSessions] = useState([]);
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

    const toDateTimeLocalValue = (value) => {
        if (!value) return '';
        const date = new Date(value);
        const tzOffset = date.getTimezoneOffset();
        const local = new Date(date.getTime() - tzOffset * 60000);
        return local.toISOString().slice(0, 16);
    };

    const handleSessionFieldChange = (name, value, options = {}) => {
        let processedValue = value;
        if (options.isNumber) {
            processedValue = value === '' ? '' : Number(value);
        }
        if (options.isDate) {
            processedValue = value ? new Date(value).toISOString() : '';
        }

        let updated = {
            ...formData,
            [name]: processedValue,
        };

        if (
            activeTab === 'sessions' &&
            (name === 'film_id' || name === 'start_time') &&
            updated.film_id &&
            updated.start_time
        ) {
            const film = films.find((f) => f.id === Number(updated.film_id));
            if (film) {
                const start = new Date(updated.start_time);
                const end = new Date(start.getTime() + film.duration_minutes * 60000);
                updated.end_time = end.toISOString();
            }
        }

        setFormData(updated);
    };

    const handleSimpleFieldChange = (field, value) => {
        let processedValue = value;
        if (field.isDate) {
            processedValue = value ? new Date(value).toISOString() : '';
        } else if (field.type === 'number') {
            processedValue = value === '' ? '' : Number(value);
        }
        setFormData((prev) => ({
            ...prev,
            [field.name]: processedValue,
        }));
    };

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
            } else if (activeTab === 'sessions') {
                const [sessionsData, filmsData, hallsData, cinemasData] = await Promise.all([
                    api.getAdminSessions(),
                    api.getFilms(),
                    api.getHalls(),
                    api.getCinemas(),
                ]);
                setSessions(sessionsData);
                setFilms(filmsData);
                setHalls(hallsData);
                setCinemas(cinemasData);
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
        if (activeTab === 'sessions') {
            setFormData({
                film_id: films[0]?.id || '',
                hall_id: halls[0]?.id || '',
                start_time: '',
                end_time: '',
                ticket_price: 500,
            });
        } else if (activeTab === 'shifts') {
            setFormData({
                employee_id: '',
                start_time: '',
                end_time: '',
            });
        } else {
            setFormData({});
        }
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
            } else if (activeTab === 'sessions') {
                await api.deleteSession(id);
            } else if (activeTab === 'shifts') {
                await api.deleteShift(id);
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
                const payload = {
                    employee_id:
                        formData.employee_id === '' || formData.employee_id === undefined
                            ? ''
                            : Number(formData.employee_id),
                    start_time: formData.start_time || '',
                    end_time: formData.end_time || '',
                };
                if (!payload.employee_id || !payload.start_time || !payload.end_time) {
                    alert('Заполните все поля смены');
                    return;
                }
                await api.createShift(payload);
            } else if (activeTab === 'sessions') {
                const payload = {
                    film_id: formData.film_id ? Number(formData.film_id) : 0,
                    hall_id: formData.hall_id ? Number(formData.hall_id) : 0,
                    start_time: formData.start_time || '',
                    end_time: formData.end_time || '',
                    ticket_price:
                        formData.ticket_price === '' || formData.ticket_price === undefined
                            ? ''
                            : Number(formData.ticket_price),
                };
                if (!payload.film_id || !payload.hall_id || !payload.start_time || !payload.end_time) {
                    alert('Заполните все поля сеанса');
                    return;
                }
                if (!payload.ticket_price || payload.ticket_price <= 0) {
                    alert('Укажите стоимость билета (больше 0)');
                    return;
                }

                if (editingItem) {
                    await api.updateSession(editingItem.id, payload);
                } else {
                    await api.createSession(payload);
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

    const renderSessionsTab = () => {
        const filmMap = {};
        films.forEach((film) => {
            filmMap[film.id] = film;
        });
        const hallMap = {};
        halls.forEach((hall) => {
            hallMap[hall.id] = hall;
        });
        const cinemaMap = {};
        cinemas.forEach((cinema) => {
            cinemaMap[cinema.id] = cinema;
        });

        return (
            <div>
                <div className="card-header">
                    <h2 className="card-title">Сеансы</h2>
                    <button className="btn btn-primary" onClick={handleCreate}>
                        <i className="fas fa-plus"></i> Добавить сеанс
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
                                <th>Фильм</th>
                                <th>Кинотеатр / Зал</th>
                                <th>Начало</th>
                                <th>Конец</th>
                                <th>Цена</th>
                                <th>Действия</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sessions.length === 0 && (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center', padding: '1rem' }}>
                                        Сеансы не найдены
                                    </td>
                                </tr>
                            )}
                            {sessions.map((session) => {
                                const film = filmMap[session.film_id];
                                const hall = hallMap[session.hall_id];
                                const cinema = hall ? cinemaMap[hall.cinema_id] : null;
                                return (
                                    <tr key={session.id}>
                                        <td>{session.id}</td>
                                        <td>{film ? film.title : `ID ${session.film_id}`}</td>
                                        <td>
                                            {cinema ? cinema.name : `Кинотеатр #${hall?.cinema_id || '-'}`}
                                            <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                                                Зал {hall?.number || session.hall_id}
                                            </div>
                                        </td>
                                        <td>{new Date(session.start_time).toLocaleString('ru-RU')}</td>
                                        <td>{new Date(session.end_time).toLocaleString('ru-RU')}</td>
                                        <td>{Number(session.ticket_price || 0).toFixed(2)} ₽</td>
                                        <td>
                                            <button
                                                className="btn btn-secondary"
                                                onClick={() => handleEdit(session)}
                                                style={{ marginRight: '0.5rem' }}
                                            >
                                                Изменить
                                            </button>
                                            <button
                                                className="btn btn-danger"
                                                onClick={() => handleDelete(session.id)}
                                            >
                                                Удалить
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        );
    };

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
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shifts.map((sh) => (
                            <tr key={sh.id}>
                                <td>{sh.id}</td>
                                <td>{sh.employee_id}</td>
                                <td>{new Date(sh.start_time).toLocaleString('ru-RU')}</td>
                                <td>{new Date(sh.end_time).toLocaleString('ru-RU')}</td>
                                <td>
                                    <button
                                        className="btn btn-danger"
                                        onClick={() => handleDelete(sh.id)}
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

        if (activeTab === 'sessions') {
            const hasData = films.length > 0 && halls.length > 0;
            const cinemasMap = {};
            cinemas.forEach((c) => {
                cinemasMap[c.id] = c;
            });
            return (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">
                                {editingItem ? 'Редактировать сеанс' : 'Создать сеанс'}
                            </h2>
                            <button
                                className="modal-close"
                                onClick={() => setShowModal(false)}
                            >
                                &times;
                            </button>
                        </div>
                        {hasData ? (
                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label className="form-label">Фильм</label>
                                    <select
                                        className="form-control"
                                        value={formData.film_id ?? ''}
                                        onChange={(e) =>
                                            handleSessionFieldChange('film_id', e.target.value, { isNumber: true })
                                        }
                                        required
                                    >
                                        <option value="" disabled>
                                            Выберите фильм
                                        </option>
                                        {films.map((film) => (
                                            <option key={film.id} value={film.id}>
                                                {film.title}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Зал</label>
                                    <select
                                        className="form-control"
                                        value={formData.hall_id ?? ''}
                                        onChange={(e) =>
                                            handleSessionFieldChange('hall_id', e.target.value, { isNumber: true })
                                        }
                                        required
                                    >
                                        <option value="" disabled>
                                            Выберите зал
                                        </option>
                                        {halls.map((hall) => {
                                            const cinemaName = cinemasMap[hall.cinema_id]?.name;
                                            return (
                                                <option key={hall.id} value={hall.id}>
                                                    {cinemaName ? `${cinemaName} — ` : ''}
                                                    Зал {hall.number}
                                                </option>
                                            );
                                        })}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Начало сеанса</label>
                                    <input
                                        type="datetime-local"
                                        className="form-control"
                                        value={toDateTimeLocalValue(formData.start_time)}
                                        onChange={(e) =>
                                            handleSessionFieldChange('start_time', e.target.value, { isDate: true })
                                        }
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Окончание сеанса</label>
                                    <input
                                        type="datetime-local"
                                        className="form-control"
                                        value={toDateTimeLocalValue(formData.end_time)}
                                        onChange={(e) =>
                                            handleSessionFieldChange('end_time', e.target.value, { isDate: true })
                                        }
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Цена билета (₽)</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        value={formData.ticket_price ?? ''}
                                        onChange={(e) =>
                                            handleSessionFieldChange('ticket_price', e.target.value, { isNumber: true })
                                        }
                                        min="1"
                                        step="10"
                                        required
                                    />
                                </div>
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
                        ) : (
                            <div className="alert alert-info">
                                Перед созданием сеансов добавьте хотя бы один фильм и зал.
                            </div>
                        )}
                    </div>
                </div>
            );
        }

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
                { name: 'start_time', label: 'Начало смены', type: 'datetime-local', required: true, isDate: true },
                { name: 'end_time', label: 'Конец смены', type: 'datetime-local', required: true, isDate: true },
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
                                    value={
                                        field.isDate
                                            ? toDateTimeLocalValue(formData[field.name])
                                            : formData[field.name] ?? ''
                                    }
                                    onChange={(e) => handleSimpleFieldChange(field, e.target.value)}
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
                        className={`btn ${activeTab === 'sessions' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActiveTab('sessions')}
                    >
                        Сеансы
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
                {activeTab === 'sessions' && renderSessionsTab()}
                {activeTab === 'employees' && renderEmployeesTab()}
                {activeTab === 'shifts' && renderShiftsTab()}
                {activeTab === 'validate' && renderTicketValidationTab()}
                {activeTab === 'reports' && renderReportsTab()}
            </div>
            {renderModal()}
        </div>
    );
}
