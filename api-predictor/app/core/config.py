"""
Configuración de la aplicación
"""

import os
from functools import lru_cache
from pydantic_settings import BaseSettings
from typing import List, Dict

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
    
    # Configuración del modelo general (retrocompatibilidad)
    model_path: str = "models/best_general.pt"
    class_names: List[str] = ['CITOPLASMATICO', 'MITOTICO', 'NEGATIVO', 'NUCLEAR']
    
    # Configuración de modelos jerárquicos
    models: Dict[str, str] = {
        'general': 'models/best_general.pt',
        'nuclear_competent': 'models/best_nuclear_competent.pt',
        'cytoplasmic_competent': 'models/best_cytoplasmic_competent.pt',
        'nucleolar_expert': 'models/best_nucleolar_expert.pt',
        'cytoplasmic_speckled_expert': 'models/best_cytoplasmic_speckled_expert.pt',
        'mitotic_expert': 'models/best_mitotic_expert.pt'
    }
    
    # Configuración de clasificación jerárquica
    enable_hierarchical_classification: bool = True
    
    # Thresholds por nivel
    threshold_general: float = 0.85
    threshold_competent: float = 0.80
    threshold_expert: float = 0.75
    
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
