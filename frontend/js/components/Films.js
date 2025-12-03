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


    const posterMap = {
        "Матрица": "/static/img/posters/матрица.jpeg",
        "Интерстеллар": "/static/img/posters/постер интер.jpeg",
        "Криминальное чтиво": "/static/img/posters/постер чтиво.jpeg",
        "Форрест Гамп": "/static/img/posters/постер форест .jpeg",
        "Начало": "/static/img/posters/постер начало.jpeg",
        "Бойцовский клуб": "/static/img/posters/постер клуб.jpeg",
    };

    const defaultPoster = "/static/img/posters/default.svg";

    return (
        <div>
            <h2 className="card-title">Каталог фильмов</h2>
            {films.length === 0 ? (
                <div className="alert alert-info">Фильмы не найдены</div>
            ) : (
                <div className="films-grid">
                    {films.map((film) => {
                        const poster = film.poster_url || posterMap[film.title] || defaultPoster;
                        return (
                            <div
                                key={film.id}
                                className="film-card"
                                onClick={() => onSelectFilm && onSelectFilm(film)}
                            >
                                <div className="film-poster">
                                    <img
                                        src={encodeURI(poster)}
                                        alt={film.title}
                                        className="film-poster-img"
                                        loading="lazy"
                                        onError={(e) => { e.target.onerror = null; e.target.src = defaultPoster; }}
                                    />
                                </div>
                                <div className="film-info">
                                    <h3 className="film-title">{film.title}</h3>
                                    <div className="film-meta">
                                        <span className="badge badge-primary">{film.genre}</span>
                                        <span>{film.duration_minutes} мин</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

