"""
Configuración de la aplicación
"""

import os
from functools import lru_cache
from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    """
    Configuraciones de la aplicación usando Pydantic Settings
    """
    app_name: str = "InmunoAI Prediction API"
    debug: bool = True
    
    # Configuración de API Keys
    api_keys: str = ""
    
    # Configuración CORS
    allowed_hosts: List[str] = ["*"]
    
    # Configuración del modelo
    model_path: str = "utils/best.pt"
    class_names: List[str] = ['CITOPLASMATICO', 'MITOTICO', 'NEGATIVO', 'NUCLEAR']
    
    # Configuración de archivos
    max_file_size: int = 10 * 1024 * 1024  # 10MB
    allowed_extensions: List[str] = [".jpg", ".jpeg", ".png", ".bmp", ".tiff"]
    
    class Config:
        env_file = ".env"
        case_sensitive = False

@lru_cache()
def get_settings() -> Settings:
    """
    Función para obtener settings como singleton
    """
    return Settings()
