const { useState, useEffect } = React;

function Tickets({ session, onClose }) {
    const { user } = useAuth();
    const [freeSeats, setFreeSeats] = useState([]);
    const [allSeats, setAllSeats] = useState([]);
    const [selectedSeat, setSelectedSeat] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [price, setPrice] = useState(500); // Базовая цена

    useEffect(() => {
        if (session) {
            loadSeats();
        }
    }, [session]);

    const loadSeats = async () => {
        try {
            setLoading(true);
            const data = await api.getFreeSeats(session.id);
            
            // Если API возвращает новую структуру с all_seats
            if (data.all_seats && Array.isArray(data.all_seats)) {
                setAllSeats(data.all_seats.map(seat => ({
                    id: seat.id,
                    number: seat.seat_number || seat.id,
                    isFree: seat.is_free,
                })));
                setFreeSeats(data.free_seat_ids || []);
            } else {
                // Старый формат - список ID
                const freeSeatsIds = Array.isArray(data) ? data : (data.free_seat_ids || []);
                setFreeSeats(freeSeatsIds);
                
                // Генерируем сетку мест (примерно 80 мест в зале) если нет информации о местах
                const seats = [];
                for (let i = 1; i <= 80; i++) {
                    seats.push({
                        id: i,
                        number: i,
                        isFree: freeSeatsIds.includes(i),
                    });
                }
                setAllSeats(seats);
            }
            setError('');
        } catch (err) {
            setError('Не удалось загрузить места: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSeatSelect = (seat) => {
        if (!seat.isFree) return;
        setSelectedSeat(seat);
    };

    const handleBuyTicket = async () => {
        if (!selectedSeat || !user) {
            setError('Выберите место и войдите в систему');
            return;
        }

        try {
            setError('');
            const ticketData = {
                session_id: session.id,
                seat_id: selectedSeat.id,
                price: price,
                is_reserved: false,
            };

            const ticket = await api.buyTicket(ticketData);
            setSuccess(`Билет успешно приобретен! Номер билета: ${ticket.ticket_number}`);
            setSelectedSeat(null);
            
            // Обновляем список свободных мест
            setTimeout(() => {
                loadSeats();
            }, 1000);
        } catch (err) {
            setError('Ошибка при покупке билета: ' + err.message);
        }
    };

    if (!session) {
        return null;
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" style={{ maxWidth: '800px' }} onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">Выбор места</h2>
                    <button className="modal-close" onClick={onClose}>&times;</button>
                </div>

                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                <div className="seats-container">
                    <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                        <h3>Экран</h3>
                        <div style={{
                            width: '100%',
                            height: '30px',
                            background: '#2196F3',
                            borderRadius: '5px',
                            margin: '1rem 0',
                        }}></div>
                    </div>

                    {loading ? (
                        <div className="loading">
                            <div className="spinner"></div>
                            <p>Загрузка мест...</p>
                        </div>
                    ) : (
                        <>
                            <div className="seats-grid">
                                {allSeats.map((seat) => (
                                    <div
                                        key={seat.id}
                                        className={`seat ${
                                            !seat.isFree
                                                ? 'occupied'
                                                : selectedSeat && selectedSeat.id === seat.id
                                                ? 'selected'
                                                : 'available'
                                        }`}
                                        onClick={() => handleSeatSelect(seat)}
                                        title={`Место ${seat.number}`}
                                    >
                                        {seat.number}
                                    </div>
                                ))}
                            </div>

                            <div className="seat-info">
                                <div className="seat-legend">
                                    <div className="seat-legend-box" style={{ background: '#e8f5e9', borderColor: '#4caf50' }}></div>
                                    <span>Свободно</span>
                                </div>
                                <div className="seat-legend">
                                    <div className="seat-legend-box" style={{ background: '#ffebee', borderColor: '#f44336' }}></div>
                                    <span>Занято</span>
                                </div>
                                <div className="seat-legend">
                                    <div className="seat-legend-box" style={{ background: '#2196F3', borderColor: '#1976D2' }}></div>
                                    <span>Выбрано</span>
                                </div>
                            </div>

                            {selectedSeat && (
                                <div className="card mt-3">
                                    <h3>Выбранное место: {selectedSeat.number}</h3>
                                    <div className="form-group">
                                        <label className="form-label">Цена (руб.)</label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            value={price}
                                            onChange={(e) => setPrice(Number(e.target.value))}
                                            min="0"
                                            step="10"
                                        />
                                    </div>
                                    <button
                                        className="btn btn-success"
                                        onClick={handleBuyTicket}
                                        disabled={!user}
                                    >
                                        {user ? 'Купить билет' : 'Войдите для покупки'}
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

