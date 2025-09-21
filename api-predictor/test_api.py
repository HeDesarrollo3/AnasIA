"""
Script de ejemplo para probar la API de predicción de InmunoAI
"""

# Para ejecutar: 
# cd "c:\Users\maria\Documents\Universidad\Software Proyecto de Grado\modhel-app\api-predictor" ; pipenv run python test_api.py "C:\Users\maria\Documents\Universidad\Proyecto de Grado\ANAS MODELOS\BASE DE DATOS - Copy\Clasificadas\CITOPLASMATICO\AC16_Citoplasmatico Fibrilar Filamentoso 18205.png"

import requests
import sys
import os
from pathlib import Path
from dotenv import load_dotenv

# Cargar variables de entorno
load_dotenv()

# Configuración de la API
BASE_URL = "http://localhost:8000"
API_KEY = os.getenv("API_KEYS")
if not API_KEY:
    raise ValueError("API_KEYS no encontrada en el archivo .env")
HEADERS = {"Authorization": f"Bearer {API_KEY}"}

def test_prediction(image_path: str):
    """Probar endpoint de predicción"""
    if not Path(image_path).exists():
        print(f"❌ Error: El archivo {image_path} no existe")
        return
    
    print(f"🔬 Realizando predicción para: {Path(image_path).name}")
    print(f"📂 Ruta completa: {image_path}")
    
    try:
        with open(image_path, "rb") as f:
            files = {"file": (Path(image_path).name, f, "image/jpeg")}
            response = requests.post(
                f"{BASE_URL}/api/v1/predict", 
                headers=HEADERS, 
                files=files
            )
        
        print(f"\n📊 Status HTTP: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ PREDICCIÓN EXITOSA")
            print("=" * 50)
            print(f"📸 Archivo: {result['filename']}")
            print(f"🎯 Predicción: {result['prediction']}")
            print(f"🎲 Confianza: {result['confidence_percentage']}%")
            print(f"📈 Valor confianza: {result['confidence']:.4f}")
            
            if 'patch_statistics' in result:
                stats = result['patch_statistics']
                print(f"\n🧩 ESTADÍSTICAS DE PARCHES:")
                print("-" * 30)
                print(f"  📊 Total parches: {stats['total_patches']}")
                print(f"  📈 Confianza promedio: {stats['average_confidence']}%")
                print(f"  📉 Confianza mínima: {stats['min_confidence']}%")
                print(f"  📊 Confianza máxima: {stats['max_confidence']}%")
                print(f"\n📋 PREDICCIONES POR PARCHE:")
                print("-" * 30)
                for class_name, class_stats in stats['by_class'].items():
                    count = class_stats['count']
                    percentage = class_stats['percentage']
                    avg_conf = class_stats['avg_confidence']
                    print(f"  {class_name:15}: {count:2d} parches ({percentage:5.1f}%) - Conf. promedio: {avg_conf:5.1f}%")
            
            print(f"\n📋 PROBABILIDADES POR CLASE:")
            print("-" * 30)
            # Ordenar por probabilidad descendente
            sorted_probs = sorted(result['class_probabilities'].items(), 
                                key=lambda x: x[1], reverse=True)
            for i, (clase, prob) in enumerate(sorted_probs):
                icon = "🏆" if i == 0 else "📊"
                print(f"  {icon} {clase}: {prob:.4f} ({prob*100:.2f}%)")
            print("=" * 50)
        else:
            print(f"❌ Error: {response.text}")
            
    except Exception as e:
        print(f"❌ Error al realizar la petición: {e}")
    
    print()

def main():
    """Función principal"""
    print("🚀 InmunoAI - Prueba de API de Predicción")
    print("=" * 50)
    
    # Probar conexión básica
    try:
        response = requests.get(f"{BASE_URL}/", timeout=5)
        print("✅ Servidor accesible")
    except requests.exceptions.ConnectionError:
        print("❌ Error: No se puede conectar al servidor")
        print("   Asegúrate de que el servidor esté ejecutándose en http://localhost:8000")
        return
    except Exception as e:
        print(f"❌ Error de conexión: {e}")
        return
    
    print()
    
    # Probar predicción si se proporciona una imagen
    if len(sys.argv) > 1:
        image_path = sys.argv[1]
        test_prediction(image_path)
    else:
        print("💡 Para probar predicción, ejecuta:")
        print("   python test_api.py <ruta_a_imagen>")
        print()
    
    print("🎉 Pruebas completadas")

if __name__ == "__main__":
    main()
