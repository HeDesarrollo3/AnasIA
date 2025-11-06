"""
Mapeo jerárquico de clases ICAP para clasificación de ANAs
Estructura: General → Competente → Experto
"""

from typing import Dict, List, Optional, Tuple
from enum import Enum


class ClassificationLevel(str, Enum):
    """Niveles de clasificación jerárquica"""
    GENERAL = "general"
    COMPETENTE = "competente"
    EXPERTO = "experto"


class ThresholdConfig:
    """Configuración de thresholds por nivel de clasificación"""
    GENERAL = 0.85
    COMPETENTE = 0.80
    EXPERTO = 0.75


# ============================================================================
# MAPEO DE CLASES A CÓDIGOS AC Y NOMBRES FORMATEADOS
# ============================================================================

class ACMapping:
    """Mapeo de clases del modelo a códigos AC y nombres completos"""
    
    # Nivel General
    GENERAL = {
        'NEGATIVO': {
            'ac_code': 'AC-0',
            'name': 'Negativo',
            'has_competent': False,
            'has_expert': False
        },
        'NUCLEAR': {
            'ac_code': 'AC-1 to AC-14, AC-29',
            'name': 'Nuclear',
            'has_competent': True,
            'has_expert': False  # Algunos tienen experto, se determina en competente
        },
        'CITOPLASMATICO': {
            'ac_code': 'AC-15 to AC-23',
            'name': 'Citoplasmatico',
            'has_competent': True,
            'has_expert': False  # Algunos tienen experto, se determina en competente
        },
        'MITOTICO': {
            'ac_code': 'AC-24 to AC-28',
            'name': 'Mitotico',
            'has_competent': False,  # Va directo a experto
            'has_expert': True
        }
    }
    
    # Nivel Competente - Nuclear
    NUCLEAR_COMPETENTE = {
        'NUCLEAR HOMOGENEO': {
            'ac_code': 'AC-1',
            'name': 'Nuclear Homogeneo',
            'has_expert': False
        },
        'NUCLEAR GRANULAR FINO DENSO': {
            'ac_code': 'AC-2',
            'name': 'Nuclear Granular Fino Denso',
            'has_expert': False
        },
        'NUCLEAR CENTROMERO': {
            'ac_code': 'AC-3',
            'name': 'Nuclear Centromero',
            'has_expert': False
        },
        'NUCLEAR GRANULAR': {
            'ac_code': 'AC-4/AC-5',
            'name': 'Nuclear Granular',
            'has_expert': False,  # Existe pero NO fue entrenado
            'note': 'No hay modelo experto disponible para esta clase'
        },
        'NUCLEOLAR': {
            'ac_code': 'AC-8 to AC-10',
            'name': 'Nucleolar',
            'has_expert': True
        }
    }
    
    # Nivel Competente - Citoplasmatico
    CYTOPLASMIC_COMPETENTE = {
        'CITOPLASMATICO FIBRILAR': {
            'ac_code': 'AC-15/AC-16/AC-17',
            'name': 'Citoplasmatico Fibrilar',
            'has_expert': False,  # Existe pero NO fue entrenado
            'note': 'No hay modelo experto disponible para esta clase'
        },
        'CITOPLASMATICO PUNTOS DISCRETOS': {
            'ac_code': 'AC-18',
            'name': 'Citoplasmatico Puntos Discretos',
            'has_expert': False,  # ES nivel experto pero se detecta en competente
            'is_expert_level': True,  # Bandera especial para AC-18
            'note': 'AC-18 es nivel experto detectado en modelo competente'
        },
        'CITOPLASMATICO GRANULAR': {
            'ac_code': 'AC-19/AC-20',
            'name': 'Citoplasmatico Granular',
            'has_expert': True
        },
        'CITOPLASMATICO RETICULAR': {
            'ac_code': 'AC-21',
            'name': 'Citoplasmatico Reticular AMA',
            'has_expert': False
        },
        'CITOPLASMATICO APARATO DE GOLGI': {
            'ac_code': 'AC-22',
            'name': 'Citoplasmatico Aparato de Golgi',
            'has_expert': False
        }
    }
    
    # Nivel Experto - Nucleolar
    NUCLEOLAR_EXPERT = {
        'NUCLEOLAR HOMOGENEO': {
            'ac_code': 'AC-8',
            'name': 'Nucleolar Homogeneo'
        },
        'NUCLEOLAR GRUMOSO': {
            'ac_code': 'AC-9',
            'name': 'Nucleolar Grumoso'
        },
        'NUCLEOLAR PUNTEADO': {
            'ac_code': 'AC-10',
            'name': 'Nucleolar Punteado'
        }
    }
    
    # Nivel Experto - Citoplasmatico Granular
    CYTOPLASMIC_SPECKLED_EXPERT = {
        'CITOPLASMATICO GRANULAR FINO DENSO': {
            'ac_code': 'AC-19',
            'name': 'Citoplasmatico Granular Fino Denso'
        },
        'CITOPLASMATICO GRANULAR FINO': {
            'ac_code': 'AC-20',
            'name': 'Citoplasmatico Granular Fino'
        }
    }
    
    # Nivel Experto - Mitotico
    MITOTIC_EXPERT = {
        'MITOTICO CENTROSOMA': {
            'ac_code': 'AC-24',
            'name': 'Mitotico Centrosoma'
        },
        'HUSO MITOTICO': {
            'ac_code': 'AC-25',
            'name': 'Huso Mitotico'
        },
        'MITOTICO NuMA': {
            'ac_code': 'AC-26',
            'name': 'Mitotico NuMA'
        },
        'MITOTICO CUERPO MEDIO': {
            'ac_code': 'AC-27',
            'name': 'Mitotico Cuerpo Medio'
        },
        'MITOTICO ENVOLTURA CROMOSOMICA': {
            'ac_code': 'AC-28',
            'name': 'Mitotico Envoltura Cromosomica'
        }
    }


# ============================================================================
# ESTRUCTURA JERÁRQUICA DE NAVEGACIÓN
# ============================================================================

class HierarchyNavigator:
    """Navega la estructura jerárquica de clasificación"""
    
    @staticmethod
    def get_next_level(general_class: str, competent_class: Optional[str] = None) -> Optional[Tuple[str, str]]:
        """
        Determina el siguiente nivel de clasificación
        
        Args:
            general_class: Clase del nivel general
            competent_class: Clase del nivel competente (opcional)
            
        Returns:
            Tupla (nivel, modelo) o None si no hay siguiente nivel
            Ejemplos:
            - ('competente', 'nuclear_competent')
            - ('experto', 'nucleolar_expert')
            - None
        """
        general_info = ACMapping.GENERAL.get(general_class)
        
        if not general_info:
            return None
        
        # Si estamos en nivel general
        if competent_class is None:
            # Negativo no tiene nivel inferior
            if general_class == 'NEGATIVO':
                return None
            
            # Mitotico va directo a experto (no tiene competente)
            if general_class == 'MITOTICO':
                if general_info['has_expert']:
                    return (ClassificationLevel.EXPERTO, 'mitotic_expert')
                return None
            
            # Nuclear o Citoplasmatico van a competente
            if general_class == 'NUCLEAR' and general_info['has_competent']:
                return (ClassificationLevel.COMPETENTE, 'nuclear_competent')
            
            if general_class == 'CITOPLASMATICO' and general_info['has_competent']:
                return (ClassificationLevel.COMPETENTE, 'cytoplasmic_competent')
            
            return None
        
        # Si estamos en nivel competente, determinar si hay experto
        if general_class == 'NUCLEAR':
            competent_info = ACMapping.NUCLEAR_COMPETENTE.get(competent_class)
            if competent_info and competent_info.get('has_expert'):
                # Solo NUCLEOLAR tiene experto entrenado
                if competent_class == 'NUCLEOLAR':
                    return (ClassificationLevel.EXPERTO, 'nucleolar_expert')
            return None
        
        if general_class == 'CITOPLASMATICO':
            competent_info = ACMapping.CYTOPLASMIC_COMPETENTE.get(competent_class)
            if competent_info:
                # AC-18 es caso especial: es experto pero ya está en competente
                if competent_info.get('is_expert_level'):
                    return None
                
                # Solo CITOPLASMATICO GRANULAR tiene experto entrenado
                if competent_info.get('has_expert') and competent_class == 'CITOPLASMATICO GRANULAR':
                    return (ClassificationLevel.EXPERTO, 'cytoplasmic_speckled_expert')
            return None
        
        return None
    
    @staticmethod
    def get_class_info(level: ClassificationLevel, class_name: str) -> Optional[Dict]:
        """
        Obtiene la información completa de una clase
        
        Args:
            level: Nivel de clasificación
            class_name: Nombre de la clase del modelo
            
        Returns:
            Diccionario con información de la clase o None
        """
        mapping = {
            ClassificationLevel.GENERAL: ACMapping.GENERAL,
            ClassificationLevel.COMPETENTE: {
                **ACMapping.NUCLEAR_COMPETENTE,
                **ACMapping.CYTOPLASMIC_COMPETENTE
            },
            ClassificationLevel.EXPERTO: {
                **ACMapping.NUCLEOLAR_EXPERT,
                **ACMapping.CYTOPLASMIC_SPECKLED_EXPERT,
                **ACMapping.MITOTIC_EXPERT
            }
        }
        
        return mapping.get(level, {}).get(class_name)
    
    @staticmethod
    def format_final_prediction(level: ClassificationLevel, class_name: str) -> str:
        """
        Formatea la predicción final sin código AC
        
        REGLAS DE FORMATEO:
        - Todos los niveles (GENERAL, COMPETENTE, EXPERTO): Solo nombre, sin código AC
        
        Args:
            level: Nivel de clasificación alcanzado
            class_name: Nombre de la clase predicha
            
        Returns:
            String formateado (solo nombre)
        """
        class_info = HierarchyNavigator.get_class_info(level, class_name)
        
        if not class_info:
            return class_name
        
        name = class_info.get('name', class_name)
        
        # Siempre retornar solo el nombre, sin código AC
        return name
    
    @staticmethod
    def get_threshold(level: ClassificationLevel) -> float:
        """
        Obtiene el threshold para un nivel específico
        
        Args:
            level: Nivel de clasificación
            
        Returns:
            Valor del threshold
        """
        thresholds = {
            ClassificationLevel.GENERAL: ThresholdConfig.GENERAL,
            ClassificationLevel.COMPETENTE: ThresholdConfig.COMPETENTE,
            ClassificationLevel.EXPERTO: ThresholdConfig.EXPERTO
        }
        
        return thresholds.get(level, 0.80)


# ============================================================================
# CONFIGURACIÓN DE MODELOS
# ============================================================================

class ModelConfig:
    """Configuración de rutas y clases de modelos"""
    
    MODELS = {
        'general': {
            'path': 'models/best_general.pt',
            'classes': ['CITOPLASMATICO', 'MITOTICO', 'NEGATIVO', 'NUCLEAR'],
            'level': ClassificationLevel.GENERAL
        },
        'nuclear_competent': {
            'path': 'models/best_nuclear_competent.pt',
            'classes': ['NUCLEAR CENTROMERO', 'NUCLEAR GRANULAR', 'NUCLEAR GRANULAR FINO DENSO', 
                       'NUCLEAR HOMOGENEO', 'NUCLEOLAR'],
            'level': ClassificationLevel.COMPETENTE
        },
        'cytoplasmic_competent': {
            'path': 'models/best_cytoplasmic_competent.pt',
            'classes': ['CITOPLASMATICO APARATO DE GOLGI', 'CITOPLASMATICO FIBRILAR', 
                       'CITOPLASMATICO GRANULAR', 'CITOPLASMATICO PUNTOS DISCRETOS', 
                       'CITOPLASMATICO RETICULAR'],
            'level': ClassificationLevel.COMPETENTE
        },
        'nucleolar_expert': {
            'path': 'models/best_nucleolar_expert.pt',
            'classes': ['NUCLEOLAR GRUMOSO', 'NUCLEOLAR HOMOGENEO', 'NUCLEOLAR PUNTEADO'],
            'level': ClassificationLevel.EXPERTO
        },
        'cytoplasmic_speckled_expert': {
            'path': 'models/best_cytoplasmic_speckled_expert.pt',
            'classes': ['CITOPLASMATICO GRANULAR FINO', 'CITOPLASMATICO GRANULAR FINO DENSO'],
            'level': ClassificationLevel.EXPERTO
        },
        'mitotic_expert': {
            'path': 'models/best_mitotic_expert.pt',
            'classes': ['HUSO MITOTICO', 'MITOTICO CENTROSOMA', 'MITOTICO CUERPO MEDIO', 
                       'MITOTICO ENVOLTURA CROMOSOMICA', 'MITOTICO NuMA'],
            'level': ClassificationLevel.EXPERTO
        }
    }
    
    @staticmethod
    def get_model_path(model_key: str) -> str:
        """Obtiene la ruta de un modelo"""
        return ModelConfig.MODELS.get(model_key, {}).get('path', '')
    
    @staticmethod
    def get_model_classes(model_key: str) -> List[str]:
        """Obtiene las clases de un modelo"""
        return ModelConfig.MODELS.get(model_key, {}).get('classes', [])
    
    @staticmethod
    def get_model_level(model_key: str) -> ClassificationLevel:
        """Obtiene el nivel de clasificación de un modelo"""
        return ModelConfig.MODELS.get(model_key, {}).get('level', ClassificationLevel.GENERAL)
