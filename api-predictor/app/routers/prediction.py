"""
Router para endpoints de predicción de imágenes
"""

from fastapi import APIRouter, UploadFile, File, HTTPException, status
from fastapi.responses import JSONResponse
from typing import Dict, Any
from app.services.prediction_service import prediction_service
from app.core.config import get_settings

router = APIRouter(tags=["prediction"])

@router.post("/predict", response_model=Dict[str, Any])
async def predict_image(
    file: UploadFile = File(..., description="Imagen para realizar predicción")
) -> JSONResponse:
    """
    Endpoint para realizar predicción sobre una imagen enviada
    
    Args:
        file: Archivo de imagen (JPG, PNG, BMP, TIFF)
        
    Returns:
        JSONResponse con el resultado de la predicción
    """
    settings = get_settings()
    
    # Validar extensión del archivo
    if file.filename:
        file_extension = "." + file.filename.split(".")[-1].lower()
        if file_extension not in settings.allowed_extensions:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Extensión de archivo no permitida. Use: {', '.join(settings.allowed_extensions)}"
            )
    
    # Validar tipo de contenido
    if not file.content_type or not file.content_type.startswith('image/'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El archivo debe ser una imagen"
        )
    
    try:
        # Leer contenido del archivo
        image_data = await file.read()
        
        if len(image_data) == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El archivo está vacío"
            )
        
        # Realizar predicción
        result = await prediction_service.predict_image(image_data, file.filename or "unknown")
        
        if result.get("status") == "error":
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Error en la predicción: {result.get('error')}"
            )
        
        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content=result
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error interno del servidor: {str(e)}"
        )
