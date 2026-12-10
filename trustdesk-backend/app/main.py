from fastapi import FastAPI

app = FastAPI(
    title="TrustDesk API",
    description="Backend for the TrustDesk AI Support Operations Agent",
    version="0.1.0",
)


@app.get("/")
def home():
    return {"message": "Welcome to TrustDesk API"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}