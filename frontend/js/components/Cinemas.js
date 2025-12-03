const { useState, useEffect } = React;

function Cinemas({ onSelectCinema }) {
    const [cinemas, setCinemas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadCinemas();
    }, []);

    const loadCinemas = async () => {
        try {
            setLoading(true);
            const data = await api.getCinemas();
            setCinemas(data);
            setError('');
        } catch (err) {
            setError('Не удалось загрузить кинотеатры: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                <p>Загрузка кинотеатров...</p>
            </div>
        );
    }

    if (error) {
        return <div className="alert alert-error">{error}</div>;
    }

    return (
        <div>
            <h2 className="card-title">Наши кинотеатры</h2>
            {cinemas.length === 0 ? (
                <div className="alert alert-info">Кинотеатры не найдены</div>
            ) : (
                <div className="cinemas-grid">
                    {cinemas.map((cinema) => (
                        <div
                            key={cinema.id}
                            className="cinema-card"
                            onClick={() => onSelectCinema && onSelectCinema(cinema)}
                            style={{ cursor: onSelectCinema ? 'pointer' : 'default' }}
                        >
                            <div className="cinema-body">
                                <h3 className="cinema-title">{cinema.name}</h3>
                                <div className="cinema-meta">
                                    <div><i className="fas fa-map-marker-alt"></i> {cinema.address}</div>
                                    {cinema.phone && (
                                        <div><i className="fas fa-phone"></i> {cinema.phone}</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

