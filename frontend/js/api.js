// API клиент для взаимодействия с бэкендом
const API_BASE_URL = '';

class ApiClient {
    constructor() {
        this.token = localStorage.getItem('token');
    }

    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('token', token);
        } else {
            localStorage.removeItem('token');
        }
    }

    getToken() {
        return this.token || localStorage.getItem('token');
    }

    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        const token = this.getToken();
        
        const config = {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...options.headers,
            },
        };

        // Для OAuth2 формы (логин)
        if (options.formData) {
            const formData = new FormData();
            formData.append('username', options.formData.username);
            formData.append('password', options.formData.password);
            config.body = formData;
            delete config.headers['Content-Type']; // FormData сам установит Content-Type
            delete config.formData;
        }

        try {
            const response = await fetch(url, config);
            const responseText = await response.text();
            let data = null;
            if (responseText) {
                try {
                    data = JSON.parse(responseText);
                } catch {
                    // оставляем data = null, будем использовать текст ошибки
                }
            }

            if (!response.ok) {
                let errorMessage = `HTTP error! status: ${response.status}`;
                if (data && data.detail) {
                    errorMessage = data.detail;
                    if (Array.isArray(data.detail)) {
                        errorMessage = data.detail.map(err => {
                            const field = err.loc ? err.loc.join('.') : '';
                            return `${field}: ${err.msg}`;
                        }).join(', ');
                    }
                } else if (responseText) {
                    errorMessage = responseText;
                }

                throw new Error(errorMessage);
            }

            return data;
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    // Auth endpoints
    async login(username, password) {
        const data = await this.request('/auth/token', {
            method: 'POST',
            formData: { username, password },
        });
        if (data.access_token) {
            this.setToken(data.access_token);
        }
        return data;
    }

    async register(userData) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
    }

    async getCurrentUser() {
        try {
            return await this.request('/auth/me');
        } catch {
            return null;
        }
    }

    async updateMe(profileData) {
        return this.request('/auth/me', {
            method: 'PUT',
            body: JSON.stringify(profileData),
        });
    }

    // Films endpoints
    async getFilms() {
        return this.request('/films/');
    }

    async createFilm(filmData) {
        return this.request('/admin/films/', {
            method: 'POST',
            body: JSON.stringify(filmData),
        });
    }

    async updateFilm(filmId, filmData) {
        return this.request(`/admin/films/${filmId}`, {
            method: 'PUT',
            body: JSON.stringify(filmData),
        });
    }

    async deleteFilm(filmId) {
        return this.request(`/admin/films/${filmId}`, {
            method: 'DELETE',
        });
    }

    // Sessions endpoints
    async getSessions(filters = {}) {
        const params = new URLSearchParams();
        if (filters.cinema_id) params.append('cinema_id', filters.cinema_id);
        if (filters.film_id) params.append('film_id', filters.film_id);
        if (filters.date_from) params.append('date_from', filters.date_from);
        if (filters.date_to) params.append('date_to', filters.date_to);
        
        const query = params.toString();
        return this.request(`/sessions/${query ? '?' + query : ''}`);
    }

    async getFreeSeats(sessionId) {
        return this.request(`/sessions/${sessionId}/free-seats`);
    }

    // Tickets endpoints
    async buyTicket(ticketData) {
        return this.request('/tickets/buy', {
            method: 'POST',
            body: JSON.stringify(ticketData),
        });
    }

    async getMyTickets() {
        return this.request('/tickets/my');
    }

    async cancelTicket(ticketId) {
        return this.request(`/tickets/${ticketId}/cancel`, {
            method: 'POST',
        });
    }

    // Public cinemas endpoint
    async getCinemas() {
        return this.request('/cinemas/');
    }

    // Admin endpoints
    async getCinemasAdmin() {
        return this.request('/admin/cinemas');
    }

    async createCinema(cinemaData) {
        return this.request('/admin/cinemas', {
            method: 'POST',
            body: JSON.stringify(cinemaData),
        });
    }

    async getCinemaSessions(cinemaId) {
        return this.request(`/sessions/?cinema_id=${cinemaId}`);
    }

    async updateCinema(cinemaId, cinemaData) {
        return this.request(`/admin/cinemas/${cinemaId}`, {
            method: 'PUT',
            body: JSON.stringify(cinemaData),
        });
    }

    async deleteCinema(cinemaId) {
        return this.request(`/admin/cinemas/${cinemaId}`, {
            method: 'DELETE',
        });
    }

    async getHalls() {
        return this.request('/admin/halls');
    }

    async createHall(hallData) {
        return this.request('/admin/halls', {
            method: 'POST',
            body: JSON.stringify(hallData),
        });
    }

    async getAdminSessions() {
        return this.request('/admin/sessions/');
    }

    async createSession(sessionData) {
        return this.request('/admin/sessions/', {
            method: 'POST',
            body: JSON.stringify(sessionData),
        });
    }

    async updateSession(sessionId, sessionData) {
        return this.request(`/admin/sessions/${sessionId}`, {
            method: 'PUT',
            body: JSON.stringify(sessionData),
        });
    }

    async deleteSession(sessionId) {
        return this.request(`/admin/sessions/${sessionId}`, {
            method: 'DELETE',
        });
    }

    // Employees & shifts (admin)
    async getEmployees() {
        return this.request('/admin/employees');
    }

    async createEmployee(empData) {
        return this.request('/admin/employees', {
            method: 'POST',
            body: JSON.stringify(empData),
        });
    }

    async updateEmployee(empId, empData) {
        return this.request(`/admin/employees/${empId}`, {
            method: 'PUT',
            body: JSON.stringify(empData),
        });
    }

    async deleteEmployee(empId) {
        return this.request(`/admin/employees/${empId}`, {
            method: 'DELETE',
        });
    }

    async getShifts() {
        return this.request('/admin/shifts');
    }

    async createShift(shiftData) {
        return this.request('/admin/shifts', {
            method: 'POST',
            body: JSON.stringify(shiftData),
        });
    }

    async deleteShift(shiftId) {
        return this.request(`/admin/shifts/${shiftId}`, {
            method: 'DELETE',
        });
    }

    // Ticket validation (for controllers & admins)
    async validateTicket(ticketNumber) {
        const params = new URLSearchParams();
        params.append('ticket_number', ticketNumber);
        return this.request(`/tickets/validate?${params.toString()}`);
    }

    // Reports (admin/cashier)
    async getSalesJournal(filters = {}) {
        const params = new URLSearchParams();
        if (filters.date_from) params.append('date_from', filters.date_from);
        if (filters.date_to) params.append('date_to', filters.date_to);
        const query = params.toString();
        return this.request(`/reports/sales-journal${query ? '?' + query : ''}`);
    }

    async getSalesStats(groupBy = 'film', filters = {}) {
        const params = new URLSearchParams();
        params.append('group_by', groupBy);
        if (filters.date_from) params.append('date_from', filters.date_from);
        if (filters.date_to) params.append('date_to', filters.date_to);
        return this.request(`/reports/sales-stats?${params.toString()}`);
    }
}

// Создаем экземпляр API клиента
const api = new ApiClient();
