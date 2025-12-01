const { useState, useEffect } = React;

function MyTickets() {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadTickets();
    }, []);

    const loadTickets = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await api.getMyTickets();
            setTickets(data);
        } catch (err) {
            setError('Не удалось загрузить билеты: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (ticket) => {
        if (!ticket.is_reserved || ticket.is_paid) {
            setError('Отменить можно только забронированный, но не оплаченный билет');
            return;
        }
        if (!confirm(`Отменить бронь билета №${ticket.ticket_number}?`)) {
            return;
        }
        try {
            setError('');
            setSuccess('');
            await api.cancelTicket(ticket.id);
            setSuccess(`Бронь билета №${ticket.ticket_number} успешно отменена`);
            await loadTickets();
        } catch (err) {
            setError('Не удалось отменить бронь: ' + err.message);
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

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                <p>Загрузка ваших билетов...</p>
            </div>
        );
    }

    return (
        <div>
            <div className="card-header">
                <h2 className="card-title">Мои билеты</h2>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            {tickets.length === 0 ? (
                <div className="alert alert-info">У вас пока нет билетов</div>
            ) : (
                <table className="table">
                    <thead>
                        <tr>
                            <th>Номер билета</th>
                            <th>Кинотеатр</th>
                            <th>Фильм</th>
                            <th>Зал / Место</th>
                            <th>Дата и время</th>
                            <th>Статус</th>
                            <th>Цена</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {tickets.map((t) => {
                            const statusText = t.is_paid
                                ? 'Оплачен'
                                : t.is_reserved
                                ? 'Забронирован'
                                : 'Не активен';
                            return (
                                <tr key={t.id}>
                                    <td>{t.ticket_number}</td>
                                    <td>{t.cinema_name}</td>
                                    <td>{t.film_title}</td>
                                    <td>
                                        Зал {t.hall_number}, место {t.seat_number}
                                    </td>
                                    <td>{formatDateTime(t.session_start_time)}</td>
                                    <td>{statusText}</td>
                                    <td>{t.price.toFixed(2)} ₽</td>
                                    <td>
                                        {t.is_reserved && !t.is_paid && (
                                            <button
                                                className="btn btn-secondary"
                                                onClick={() => handleCancel(t)}
                                            >
                                                Отменить бронь
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
        </div>
    );
}


