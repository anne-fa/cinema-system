const { useState, useEffect } = React;

function AllSessions({ cinemaId, filmId }) {
    const [sessions, setSessions] = useState([]);
    const [films, setFilms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadData();
    }, [cinemaId, filmId]);

    const buildFilters = (mode = 'week') => {
        const filters = {};
        if (cinemaId) filters.cinema_id = cinemaId;
        if (filmId) filters.film_id = filmId;

        if (mode === 'week') {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const weekLater = new Date(today);
            weekLater.setDate(weekLater.getDate() + 7);
            filters.date_from = today.toISOString();
            filters.date_to = weekLater.toISOString();
        } else if (mode === 'upcoming') {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            filters.date_from = today.toISOString();
        }

        return filters;
    };

    const loadData = async () => {
        try {
            setLoading(true);
            
            // Загружаем все фильмы для отображения названий
            const filmsData = await api.getFilms();
            setFilms(filmsData);
            
            let sessionsData = await api.getSessions(buildFilters('week'));
            if (sessionsData.length === 0) {
                sessionsData = await api.getSessions(buildFilters('upcoming'));
            }
            if (sessionsData.length === 0) {
                sessionsData = await api.getSessions(buildFilters(null));
            }
            sessionsData.sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
            setSessions(sessionsData);
            setError('');
        } catch (err) {
            setError('Не удалось загрузить сеансы: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const getFilmTitle = (filmId) => {
        const film = films.find(f => f.id === filmId);
        return film ? film.title : `Фильм #${filmId}`;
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

    // Группируем сеансы по дате и фильму
    const groupedSessions = sessions.reduce((acc, session) => {
        const date = new Date(session.start_time).toLocaleDateString('ru-RU');
        const filmTitle = getFilmTitle(session.film_id);
        
        if (!acc[date]) {
            acc[date] = {};
        }
        if (!acc[date][filmTitle]) {
            acc[date][filmTitle] = [];
        }
        acc[date][filmTitle].push(session);
        return acc;
    }, {});

    if (Object.keys(groupedSessions).length === 0) {
        return <div className="alert alert-info">Сеансы не найдены</div>;
    }

    return (
        <div>
            <h2 className="card-title">Расписание сеансов</h2>
            <div className="sessions-list">
                {Object.entries(groupedSessions).map(([date, filmsSessions]) => (
                    <div key={date} style={{ marginBottom: '2rem' }}>
                        <h3 style={{ marginBottom: '1rem', color: '#2196F3', fontSize: '1.3rem' }}>
                            <i className="fas fa-calendar-alt"></i> {date}
                        </h3>
                        {Object.entries(filmsSessions).map(([filmTitle, dateSessions]) => (
                            <div key={filmTitle} style={{ marginBottom: '1.5rem' }}>
                                <h4 style={{ marginBottom: '0.5rem', color: '#333' }}>{filmTitle}</h4>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                    {dateSessions.map((session) => (
                                        <div
                                            key={session.id}
                                            className="session-item"
                                            style={{ flex: '0 0 auto', minWidth: '200px' }}
                                        >
                                                <div className="session-info">
                                                    <div className="session-time">
                                                        {new Date(session.start_time).toLocaleTimeString('ru-RU', {
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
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
                                            </div>
                                        ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
