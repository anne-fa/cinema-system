from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Cinema System"
    database_url: str = "postgresql+psycopg2://cinema:cinema@db:5432/cinema"
    jwt_secret_key: str = "supersecret"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    class Config:
        env_prefix = ""
        env_file = ".env"


settings = Settings()
