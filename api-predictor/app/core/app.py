"""
Configuración principal de la aplicación FastAPI
"""

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import get_settings
from app.core.security import get_api_key
from app.routers import prediction

def create_app() -> FastAPI:
    """
    Factory function para crear la aplicación FastAPI
    """
    settings = get_settings()
    
    app = FastAPI(
        title=settings.app_name,
        description="API para predicción de imágenes médicas usando YOLOv8",
        version="1.0.0",
        docs_url="/docs" if settings.debug else None,
        redoc_url="/redoc" if settings.debug else None,
    )
    
    # Configurar CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_hosts,
        allow_credentials=True,
        allow_methods=["GET", "POST"],
        allow_headers=["*"],
    )
    
    # Incluir rutas con dependencia de API key
    app.include_router(
        prediction.router,
        prefix="/api/v1",
        dependencies=[Depends(get_api_key)]
    )
    
    return app
