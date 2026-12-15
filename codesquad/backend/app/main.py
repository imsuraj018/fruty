
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers.submissions import router as submissions_router
from app.routers.execution import router as execution_router

app = FastAPI(
    title="CodeSquad Execution API",
    description="Backend API for CodeSquad code execution using Judge0",
    version="1.0.0",
)

# Development frontend origin.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)


@app.get("/")
async def root():
    return {
        "message": "Welcome to CodeSquad Execution API",
        "status": "running",
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "codesquad-backend",
    }


app.include_router(execution_router)
app.include_router(submissions_router)