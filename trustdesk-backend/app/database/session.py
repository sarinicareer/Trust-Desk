import os

from dotenv import load_dotenv
from sqlalchemy import URL, create_engine
from sqlalchemy.orm import sessionmaker

load_dotenv()

database_url = os.getenv("DATABASE_URL")

if not database_url:
    required_db_settings = {
        "DB_USER": os.getenv("DB_USER"),
        "DB_PASSWORD": os.getenv("DB_PASSWORD"),
        "DB_HOST": os.getenv("DB_HOST"),
        "DB_NAME": os.getenv("DB_NAME"),
    }
    missing_settings = [
        name for name, value in required_db_settings.items() if not value
    ]
    if missing_settings:
        raise RuntimeError(
            "Database configuration is missing: "
            + ", ".join(missing_settings)
            + ". Set DATABASE_URL or all DB_* variables."
        )

    database_url = URL.create(
        drivername="postgresql+psycopg2",        username=required_db_settings["DB_USER"],
        password=required_db_settings["DB_PASSWORD"],
        host=required_db_settings["DB_HOST"],
        port=int(os.getenv("DB_PORT", "5432")),
        database=required_db_settings["DB_NAME"],
    )

engine = create_engine(database_url)

SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()