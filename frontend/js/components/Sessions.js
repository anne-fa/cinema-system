const { useState, useEffect } = React;

function Sessions({ filmId, onSelectSession }) {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (filmId) {
            loadSessions();
        }
    }, [filmId]);

    const loadSessions = async () => {
        try {
            setLoading(true);
            const data = await api.getSessions({ film_id: filmId });
            setSessions(data);
            setError('');
        } catch (err) {
            setError('Не удалось загрузить сеансы: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const formatDateTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (!filmId) {
        return <div className="alert alert-info">Выберите фильм для просмотра сеансов</div>;
    }

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                <p>Загрузка сеансов...</p>
            </div>
        );
    }

    if (error) {
        return <div className="alert alert-error">{error}</div>;
    }

    // Группируем сеансы по дате
    const groupedSessions = sessions.reduce((acc, session) => {
        const date = new Date(session.start_time).toLocaleDateString('ru-RU');
        if (!acc[date]) {
            acc[date] = [];
        }
        acc[date].push(session);
        return acc;
    }, {});

    return (
        <div>
            <h2 className="card-title">Сеансы</h2>
            {Object.keys(groupedSessions).length === 0 ? (
                <div className="alert alert-info">Сеансы не найдены</div>
            ) : (
                <div className="sessions-list">
                    {Object.entries(groupedSessions).map(([date, dateSessions]) => (
                        <div key={date}>
                            <h3 style={{ marginBottom: '1rem', color: '#2196F3' }}>{date}</h3>
                            {dateSessions.map((session) => (
                                <div key={session.id} className="session-item">
                                    <div className="session-info">
                                        <div className="session-time">
                                            {formatDateTime(session.start_time)}
                                        </div>
                                        <div className="session-details">
                                            {session.cinema_name ? (
                                                <>
                                                    <div><strong>{session.cinema_name}</strong></div>
                                                    {session.cinema_address && <div>{session.cinema_address}</div>}
                                                    <div>Зал {session.hall_number ?? session.hall_id}</div>
                                                    <div>Цена: {Number(session.ticket_price || 0).toFixed(2)} ₽</div>
                                                </>
                                            ) : (
                                                <>
                                                    <div>Зал {session.hall_id}</div>
                                                    <div>Цена: {Number(session.ticket_price || 0).toFixed(2)} ₽</div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    {onSelectSession && (
                                        <button
                                            className="btn btn-primary"
                                            onClick={() => onSelectSession(session)}
                                        >
                                            Выбрать место
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
