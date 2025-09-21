# API de Predicción - InmunoAI

API REST para clasificación de imágenes médicas usando YOLOv8 con votación híbrida.

## Instalación

```bash
# Instalar dependencias
pipenv install

# Ejecutar servidor
pipenv run python main.py
```

## Uso

### Autenticación
Usar API Key en header:
```bash
Authorization: Bearer inmunoai_dev_key_2024
```

### Endpoint Principal
```bash
POST /api/v1/predict
```

**Parámetros:**
- `file`: Imagen (JPG, PNG, BMP, TIFF, máx. 10MB)

**Respuesta:**
```json
{
  "filename": "imagen.jpg",
  "prediction": "NUCLEAR",
  "confidence_percentage": 85.42,
  "class_probabilities": {
    "CITOPLASMATICO": 0.1234,
    "MITOTICO": 0.0567,
    "NEGATIVO": 0.1234,
    "NUCLEAR": 0.8542
  },
  "patch_statistics": {
    "total_patches": 12,
    "average_confidence": 78.5
  },
  "voting_method": "hybrid_voting",
  "status": "success"
}
```

## Clases de Clasificación

- **CITOPLASMATICO**: Patrón citoplásmico
- **MITOTICO**: Patrón mitótico  
- **NEGATIVO**: Resultado negativo
- **NUCLEAR**: Patrón nuclear

## Documentación

- Swagger: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Pruebas

```bash
python test_api.py <ruta_imagen>
```
