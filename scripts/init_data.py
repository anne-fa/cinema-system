"""
Скрипт для заполнения базы данных тестовыми данными
"""
from datetime import datetime, timedelta
from sqlalchemy.orm import Session

from app.db import SessionLocal
from app.models import Film, Cinema, Hall, Seat, Session as SessionModel


def init_data():
    db = SessionLocal()
    try:
        # Очистка существующих данных (опционально)
        print("Создание тестовых данных...")

        # 1. Создаем фильмы
        films_data = [
            {"title": "Матрица", "genre": "Фантастика", "duration_minutes": 136},
            {"title": "Интерстеллар", "genre": "Фантастика", "duration_minutes": 169},
            {"title": "Криминальное чтиво", "genre": "Криминал", "duration_minutes": 154},
            {"title": "Форрест Гамп", "genre": "Драма", "duration_minutes": 142},
            {"title": "Начало", "genre": "Боевик", "duration_minutes": 148},
            {"title": "Бойцовский клуб", "genre": "Драма", "duration_minutes": 139},
        ]

        films = []
        for film_data in films_data:
            existing = db.query(Film).filter(Film.title == film_data["title"]).first()
            if existing:
                print(f"Фильм '{film_data['title']}' уже существует")
                films.append(existing)
            else:
                film = Film(**film_data)
                db.add(film)
                db.flush()
                films.append(film)
                print(f"Создан фильм: {film.title}")

        # 2. Создаем кинотеатры
        cinemas_data = [
            {
                "name": "Кинотеатр Центральный",
                "address": "ул. Ленина, д. 10, г. Москва",
                "phone": "+7 (495) 123-45-67",
                "admin_full_name": "Иванов Иван Иванович"
            },
            {
                "name": "Кинотеатр Премьер",
                "address": "пр. Мира, д. 25, г. Москва",
                "phone": "+7 (495) 234-56-78",
                "admin_full_name": "Петрова Мария Сергеевна"
            },
            {
                "name": "Кинотеатр Арт",
                "address": "ул. Тверская, д. 5, г. Москва",
                "phone": "+7 (495) 345-67-89",
                "admin_full_name": "Сидоров Петр Александрович"
            },
        ]

        cinemas = []
        for cinema_data in cinemas_data:
            existing = db.query(Cinema).filter(Cinema.name == cinema_data["name"]).first()
            if existing:
                print(f"Кинотеатр '{cinema_data['name']}' уже существует")
                cinemas.append(existing)
            else:
                cinema = Cinema(**cinema_data)
                db.add(cinema)
                db.flush()
                cinemas.append(cinema)
                print(f"Создан кинотеатр: {cinema.name}")

        # 3. Создаем залы для каждого кинотеатра
        halls = []
        for cinema in cinemas:
            # Создаем по 2 зала для каждого кинотеатра
            for hall_num in [1, 2]:
                existing = db.query(Hall).filter(
                    Hall.cinema_id == cinema.id,
                    Hall.number == hall_num
                ).first()
                if existing:
                    print(f"Зал {hall_num} в кинотеатре '{cinema.name}' уже существует")
                    halls.append(existing)
                else:
                    seats_count = 80 if hall_num == 1 else 120
                    hall = Hall(
                        cinema_id=cinema.id,
                        number=hall_num,
                        seats_count=seats_count,
                        hall_type="standard" if hall_num == 1 else "premium"
                    )
                    db.add(hall)
                    db.flush()
                    halls.append(hall)
                    print(f"Создан зал {hall.number} в кинотеатре '{cinema.name}'")

                    # Создаем места в зале
                    for seat_num in range(1, seats_count + 1):
                        seat = Seat(
                            hall_id=hall.id,
                            seat_number=seat_num
                        )
                        db.add(seat)
                    print(f"  Создано {seats_count} мест в зале {hall.number}")

        # 4. Создаем сеансы
        now = datetime.now()
        # Округляем до следующего часа
        base_time = now.replace(minute=0, second=0, microsecond=0) + timedelta(hours=1)

        sessions_data = []
        for day_offset in range(7):  # На неделю вперед
            day_start = base_time + timedelta(days=day_offset)
            
            for hall in halls[:2]:  # Только первые 2 зала каждого кинотеатра
                film = films[day_offset % len(films)]  # Ротация фильмов
                
                # Создаем 3-4 сеанса в день для каждого зала
                for session_num in range(3):
                    start_hour = 10 + session_num * 4  # 10:00, 14:00, 18:00
                    start_time = day_start.replace(hour=start_hour)
                    end_time = start_time + timedelta(minutes=film.duration_minutes)
                    
                    # Проверяем конфликты
                    conflict = db.query(SessionModel).filter(
                        SessionModel.hall_id == hall.id,
                        SessionModel.start_time < end_time,
                        SessionModel.end_time > start_time
                    ).first()
                    
                    if not conflict:
                        sessions_data.append({
                            "film_id": film.id,
                            "hall_id": hall.id,
                            "start_time": start_time,
                            "end_time": end_time
                        })

        created_sessions = []
        for session_data in sessions_data:
            existing = db.query(SessionModel).filter(
                SessionModel.film_id == session_data["film_id"],
                SessionModel.hall_id == session_data["hall_id"],
                SessionModel.start_time == session_data["start_time"]
            ).first()
            
            if not existing:
                session = SessionModel(**session_data)
                db.add(session)
                created_sessions.append(session)
                film_title = next((f.title for f in films if f.id == session_data["film_id"]), f"Фильм #{session_data['film_id']}")
                print(f"Создан сеанс: {film_title} в зале {session_data['hall_id']} в {session_data['start_time']}")

        db.commit()
        print("\n✅ Тестовые данные успешно созданы!")
        print(f"  - Фильмов: {len(films)}")
        print(f"  - Кинотеатров: {len(cinemas)}")
        print(f"  - Залов: {len(halls)}")
        print(f"  - Сеансов создано: {len(created_sessions)}")

    except Exception as e:
        db.rollback()
        print(f"❌ Ошибка при создании данных: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    init_data()

