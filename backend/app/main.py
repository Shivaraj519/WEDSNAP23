from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from app.core.config import settings
from app.core.logging import get_logger
from app.api.routes import auth, weddings, photos, gallery, devices, face_search
from app.websocket.manager import manager

logger = get_logger("wedsnap")
limiter = Limiter(key_func=get_remote_address)

app = FastAPI(
    title="WedSnap API",
    description="Real-time wedding photography sharing platform",
    version="1.0.0",
    docs_url="/docs" if settings.debug else None,
    redoc_url="/redoc" if settings.debug else None,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1")
app.include_router(weddings.router, prefix="/api/v1")
app.include_router(photos.router, prefix="/api/v1")
app.include_router(gallery.router, prefix="/api/v1")
app.include_router(devices.router, prefix="/api/v1")
app.include_router(face_search.router, prefix="/api/v1")


@app.on_event("startup")
async def startup_event():
    logger.info("WedSnap API starting up...")


@app.get("/health")
async def health_check():
    return {"status": "ok", "version": "1.0.0", "app": settings.app_name}


@app.websocket("/ws/{wedding_id}")
async def websocket_endpoint(websocket: WebSocket, wedding_id: str):
    await manager.connect(websocket, wedding_id)
    try:
        while True:
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        manager.disconnect(websocket, wedding_id)


@app.exception_handler(404)
async def not_found(request: Request, exc):
    return JSONResponse(status_code=404, content={"detail": "Not found"})


@app.exception_handler(500)
async def server_error(request: Request, exc):
    logger.error(f"Internal server error: {exc}")
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})
