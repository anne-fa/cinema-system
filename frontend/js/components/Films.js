const { useState, useEffect } = React;

function Films({ onSelectFilm }) {
    const [films, setFilms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadFilms();
    }, []);

    const loadFilms = async () => {
        try {
            setLoading(true);
            const data = await api.getFilms();
            setFilms(data);
            setError('');
        } catch (err) {
            setError('Не удалось загрузить фильмы: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                <p>Загрузка фильмов...</p>
            </div>
        );
    }

    if (error) {
        return <div className="alert alert-error">{error}</div>;
    }

    return (
        <div>
            <h2 className="card-title">Каталог фильмов</h2>
            {films.length === 0 ? (
                <div className="alert alert-info">Фильмы не найдены</div>
            ) : (
                <div className="films-grid">
                    {films.map((film) => (
                        <div
                            key={film.id}
                            className="film-card"
                            onClick={() => onSelectFilm && onSelectFilm(film)}
                        >
                            <div className="film-poster">
                                <i className="fas fa-film"></i>
                            </div>
                            <div className="film-info">
                                <h3 className="film-title">{film.title}</h3>
                                <div className="film-meta">
                                    <span className="badge badge-primary">{film.genre}</span>
                                    <span>{film.duration_minutes} мин</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

