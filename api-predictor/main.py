"""
API de predicción de imágenes usando YOLOv8
Autor: InmunoAI
Descripción: API REST para generar predicciones de imágenes médicas
"""

import uvicorn
from app.core.app import create_app

# Crear instancia de la aplicación FastAPI
app = create_app()

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )

# comando para correr el servidor de FastAPI:
# cd api-predictor; pipenv run python main.py
# o
# cd api-predictor; uvicorn main:app --host 0.0.0.0 --port 8000 --reload --log-level info