from fastapi import FastAPI

from app.api.router import api_router
import app.database.models

app = FastAPI(
    title="TrustDesk API",
    description="Backend for the TrustDesk AI Support Operations Agent",
    version="0.1.0",
)

app.include_router(api_router)


@app.get("/")
def home():
    return {"message": "Welcome to TrustDesk API"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}