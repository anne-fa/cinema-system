const { useState } = React;

function App() {
    const { user, logout, isAdmin } = useAuth();
    const [currentPage, setCurrentPage] = useState('home');
    const [homeTab, setHomeTab] = useState('films'); // films, cinemas, sessions
    const [selectedFilm, setSelectedFilm] = useState(null);
    const [selectedCinema, setSelectedCinema] = useState(null);
    const [selectedSession, setSelectedSession] = useState(null);
    const [showAuthModal, setShowAuthModal] = useState(false);

    const handleFilmSelect = (film) => {
        setSelectedFilm(film);
        setCurrentPage('sessions');
    };

    const handleCinemaSelect = (cinema) => {
        setSelectedCinema(cinema);
        setHomeTab('sessions');
    };

    const handleSessionSelect = (session) => {
        setSelectedSession(session);
    };

    const handleBack = () => {
        if (currentPage === 'sessions') {
            setCurrentPage('home');
            setSelectedFilm(null);
        }
    };

    const renderHomePage = () => {
        return (
            <div>
                <div style={{ display: 'flex', gap: '1rem', borderBottom: '2px solid #f0f0f0', marginBottom: '2rem', paddingBottom: '1rem' }}>
                    <button
                        className={`btn ${homeTab === 'films' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setHomeTab('films')}
                    >
                        <i className="fas fa-film"></i> Фильмы
                    </button>
                    <button
                        className={`btn ${homeTab === 'cinemas' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setHomeTab('cinemas')}
                    >
                        <i className="fas fa-building"></i> Кинотеатры
                    </button>
                    <button
                        className={`btn ${homeTab === 'sessions' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setHomeTab('sessions')}
                    >
                        <i className="fas fa-calendar-alt"></i> Сеансы
                    </button>
                </div>
                
                {homeTab === 'films' && <Films onSelectFilm={handleFilmSelect} />}
                {homeTab === 'cinemas' && <Cinemas onSelectCinema={handleCinemaSelect} />}
                {homeTab === 'sessions' && (
                    <AllSessions
                        cinemaId={selectedCinema?.id}
                        filmId={selectedFilm?.id}
                    />
                )}
            </div>
        );
    };

    const renderPage = () => {
        switch (currentPage) {
            case 'home':
                return renderHomePage();
            case 'sessions':
                return (
                    <div>
                        <button className="btn btn-secondary mb-2" onClick={handleBack}>
                            <i className="fas fa-arrow-left"></i> Назад к фильмам
                        </button>
                        <Sessions
                            filmId={selectedFilm?.id}
                            onSelectSession={handleSessionSelect}
                        />
                        {selectedSession && (
                            <Tickets
                                session={selectedSession}
                                onClose={() => setSelectedSession(null)}
                            />
                        )}
                    </div>
                );
            case 'admin':
                return <Admin />;
            case 'profile':
                return <Profile />;
            case 'my-tickets':
                return <MyTickets />;
            default:
                return renderHomePage();
        }
    };

    const goHome = () => {
        setCurrentPage('home');
        setHomeTab('films');
        setSelectedFilm(null);
        setSelectedCinema(null);
        setSelectedSession(null);
    };

    const handleLogout = () => {
        logout();
        goHome();
    };

    return (
        <div>
            <nav className="navbar">
                <div className="navbar-content">
                    <div className={`navbar-brand ${!user ? 'navbar-brand-centered' : ''}`}>
                        <div className="brand-simple">NEOCINEMA</div>
                    </div>
                    {(user || isAdmin()) && (
                        <ul className="navbar-nav">
                            {user && (
                                <>
                                    <li>
                                        <a
                                            href="#"
                                            className={currentPage === 'profile' ? 'active' : ''}
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setCurrentPage('profile');
                                            }}
                                        >
                                            <i className="fas fa-user-circle"></i> Профиль
                                        </a>
                                    </li>
                                    <li>
                                        <a
                                            href="#"
                                            className={currentPage === 'my-tickets' ? 'active' : ''}
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setCurrentPage('my-tickets');
                                            }}
                                        >
                                            <i className="fas fa-ticket-alt"></i> Мои билеты
                                        </a>
                                    </li>
                                </>
                            )}
                            {isAdmin() && (
                                <li>
                                    <a
                                        href="#"
                                        className={currentPage === 'admin' ? 'active' : ''}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            setCurrentPage('admin');
                                        }}
                                    >
                                        <i className="fas fa-cog"></i> Админ-панель
                                    </a>
                                </li>
                            )}
                        </ul>
                    )}
                    <div className="navbar-user">
                        {currentPage !== 'home' && (
                            <button
                                className="btn btn-secondary"
                                onClick={goHome}
                                style={{ marginRight: '0.5rem' }}
                            >
                                <i className="fas fa-film"></i> Каталог
                            </button>
                        )}
                        {user ? (
                            <div className="user-info">
                                <span>
                                    {user.full_name}
                                    {isAdmin() && (
                                        <span className="badge badge-success" style={{ marginLeft: '0.5rem' }}>
                                            {user.role}
                                        </span>
                                    )}
                                </span>
                                <button className="btn btn-secondary" onClick={handleLogout}>
                                    Выйти
                                </button>
                            </div>
                        ) : (
                            <button
                                className="btn btn-primary"
                                onClick={() => setShowAuthModal(true)}
                            >
                                <i className="fas fa-sign-in-alt"></i> Войти
                            </button>
                        )}
                    </div>
                </div>
            </nav>

            <div className="container">
                <div className="card">{renderPage()}</div>
            </div>

            {showAuthModal && (
                <AuthModal onClose={() => setShowAuthModal(false)} />
            )}
        </div>
    );
}
