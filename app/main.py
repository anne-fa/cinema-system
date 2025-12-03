from fastapi import FastAPI
from fastapi.responses import HTMLResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import os

from sqlalchemy import inspect, text

from app.db import Base, engine
from app.routers import (
    auth,
    films,
    sessions,
    tickets,
    cinemas,
    admin_films,
    admin_cinemas,
    admin_sessions,
    reports,
    control_notify,
    employees,
)


def create_app() -> FastAPI:
    app = FastAPI(title="Cinema System")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )


    Base.metadata.create_all(bind=engine)
    _ensure_ticket_price_column()

    app.include_router(auth.router)
    app.include_router(films.router)
    app.include_router(sessions.router)
    app.include_router(tickets.router)
    app.include_router(cinemas.router)
    app.include_router(admin_films.router)
    app.include_router(admin_cinemas.router)
    app.include_router(admin_sessions.router)
    app.include_router(reports.router)
    app.include_router(control_notify.router)
    app.include_router(employees.router)

    
    frontend_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")
    
    if os.path.exists(frontend_dir):
  
        css_dir = os.path.join(frontend_dir, "css")
        js_dir = os.path.join(frontend_dir, "js")
        
        if os.path.exists(css_dir):
            app.mount("/static/css", StaticFiles(directory=css_dir), name="static_css")
        
        if os.path.exists(js_dir):
            app.mount("/static/js", StaticFiles(directory=js_dir), name="static_js")
        
        
        img_dir = os.path.join(frontend_dir, "img")
        if os.path.exists(img_dir):
            app.mount("/static/img", StaticFiles(directory=img_dir), name="static_img")

    @app.get("/", response_class=HTMLResponse)
    def root():
        frontend_index = os.path.join(frontend_dir, "index.html")
        if os.path.exists(frontend_index):
            with open(frontend_index, "r", encoding="utf-8") as f:
                return f.read()
        
     
        return """
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Cinema System - Система управления кинотеатрами</title>
            <style>
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
                    max-width: 800px;
                    margin: 50px auto;
                    padding: 20px;
                    background-color: #f5f5f5;
                }
                .container {
                    background: white;
                    padding: 40px;
                    border-radius: 10px;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                }
                h1 {
                    color: #333;
                    margin-bottom: 20px;
                }
                .info {
                    background: #e8f4f8;
                    padding: 20px;
                    border-radius: 5px;
                    margin: 20px 0;
                }
                .links {
                    margin-top: 30px;
                }
                .links a {
                    display: inline-block;
                    margin: 10px 10px 10px 0;
                    padding: 10px 20px;
                    background: #007bff;
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                    transition: background 0.3s;
                }
                .links a:hover {
                    background: #0056b3;
                }
                .version {
                    color: #666;
                    font-size: 0.9em;
                    margin-top: 20px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>🎬 Система управления кинотеатрами</h1>
                <div class="info">
                    <p><strong>Добро пожаловать!</strong></p>
                    <p>Это API для управления сетью кинотеатров. Используйте ссылки ниже для доступа к документации и API.</p>
                </div>
                <div class="links">
                    <a href="/docs"> Swagger UI (Интерактивная документация)</a>
                    <a href="/redoc"> ReDoc (Альтернативная документация)</a>
                    <a href="/health"> Проверка здоровья системы</a>
                </div>
                <div class="version">Версия: 1.0.0</div>
            </div>
        </body>
        </html>
        """

    @app.get("/health")
    def health_check():
        return {"status": "ok"}

    return app


def _ensure_ticket_price_column() -> None:
    insp = inspect(engine)
    columns = [col["name"] for col in insp.get_columns("sessions")]
    if "ticket_price" not in columns:
        with engine.connect() as conn:
            conn.execute(
                text("ALTER TABLE sessions ADD COLUMN ticket_price NUMERIC(10, 2) NOT NULL DEFAULT 500")
            )
            conn.commit()


app = create_app()
