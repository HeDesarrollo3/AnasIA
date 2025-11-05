"""
Diagrama Visual del Flujo de Clasificación Jerárquica
"""

FLUJO_CLASIFICACION = """
╔══════════════════════════════════════════════════════════════════════════════╗
║                    SISTEMA DE CLASIFICACIÓN JERÁRQUICA ICAP                  ║
║                         6 Modelos YOLOv8 Especializados                      ║
╚══════════════════════════════════════════════════════════════════════════════╝

┌──────────────────────────────────────────────────────────────────────────────┐
│ FASE 1: PREPROCESAMIENTO (Una sola vez)                                     │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  1. Cargar Imagen                                                            │
│     └─→ PIL.Image.open()                                                     │
│                                                                              │
│  2. Aplicar CLAHE + Filtro Gaussiano                                         │
│     ├─→ Extraer canal verde                                                  │
│     ├─→ CLAHE (clipLimit=2.0, tileGridSize=(8,8))                           │
│     └─→ GaussianBlur (3x3)                                                   │
│                                                                              │
│  3. Crear Patches 640x640 con 40% overlap                                    │
│     └─→ patches[] (reutilizados en TODOS los niveles)                       │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│ NIVEL 1: GENERAL (Threshold: 0.85)                                          │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Modelo: best_general.pt                                                     │
│  Clases: [NEGATIVO, NUCLEAR, CITOPLASMATICO, MITOTICO]                      │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────┐              │
│  │ Votación Adaptativa Sofisticada                           │              │
│  │                                                            │              │
│  │  🔬 Para MITOTICO (clase rara/dispersa):                  │              │
│  │    Estrategia 1: Max prob ≥70% → MITOTICO                │              │
│  │    Estrategia 2: ≥2 patches con >30% prob y avg ≥50%     │              │
│  │      │              │
│  │                                                            │              │
│  │  📊 Para otras clases:                                     │              │
│  │    • 60% Votación por mayoría                             │              │
│  │    • 40% Promedio ponderado por confianza                 │              │
│  └────────────────────────────────────────────────────────────┘              │
│                                                                              │
│  Resultado: clase_general, confidence                                        │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────┐             │
│  │ Decisión:                                                   │             │
│  │                                                             │             │
│  │  ◆ Si confidence < 0.85  → RETORNAR GENERAL                │             │
│  │  ◆ Si clase = NEGATIVO   → FINALIZAR (no tiene inferior)   │             │
│  │  ◆ Si clase = MITOTICO   → IR A EXPERTO (salta competente) │             │
│  │  ◆ Si clase = NUCLEAR    → IR A COMPETENTE NUCLEAR         │             │
│  │  ◆ Si clase = CITOPLASM  → IR A COMPETENTE CITOPLASMATICO  │             │
│  └─────────────────────────────────────────────────────────────┘             │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
          │                                    │                        │
          │ NEGATIVO                           │ MITOTICO               │ NUCLEAR/CITOPLASM
          ▼                                    ▼                        ▼
    ┌─────────┐                         ┌──────────────┐         ┌──────────────┐
    │FINALIZAR│                         │ SALTAR A     │         │ CONTINUAR A  │
    │ AC-0    │                         │ EXPERTO      │         │ COMPETENTE   │
    └─────────┘                         └──────────────┘         └──────────────┘
                                               │                        │
                                               │                        ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│ NIVEL 2: COMPETENTE (Threshold: 0.80)                                       │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌────────────────────────────┐  ┌─────────────────────────────┐             │
│  │ NUCLEAR COMPETENTE         │  │ CITOPLASMATICO COMPETENTE   │             │
│  ├────────────────────────────┤  ├─────────────────────────────┤             │
│  │ best_nuclear_competent.pt  │  │ best_cytoplasmic_competent  │             │
│  ├────────────────────────────┤  ├─────────────────────────────┤             │
│  │ 5 clases:                  │  │ 5 clases:                   │             │
│  │  • Nuclear Homogeneo       │  │  • Cito Fibrilar            │             │
│  │  • Nuclear Granular F.D.   │  │  • Cito Puntos Discretos ★  │             │
│  │  • Nuclear Centromero      │  │  • Cito Granular            │             │
│  │  • Nuclear Granular        │  │  • Cito Reticular           │             │
│  │  • Nucleolar               │  │  • Cito Aparato Golgi       │             │
│  └────────────────────────────┘  └─────────────────────────────┘             │
│                                                                              │
│  ★ AC-18 es caso especial (nivel experto detectado en competente)            │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────┐             │
│  │ Decisión:                                                   │             │
│  │                                                             │             │
│  │  ◆ Si modelo no existe    → RETORNAR GENERAL + nota        │             │
│  │  ◆ Si confidence < 0.80   → RETORNAR GENERAL + nota        │             │
│  │  ◆ Si clase = AC-18       → FINALIZAR (es experto)         │             │
│  │  ◆ Si clase tiene experto → IR A EXPERTO                   │             │
│  │  ◆ Si NO tiene experto    → FINALIZAR COMPETENTE + nota    │             │
│  └─────────────────────────────────────────────────────────────┘             │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
                    │                           │                        │
        Confianza baja                   AC-18 o sin experto         Tiene experto
                    │                           │                        │
                    ▼                           ▼                        ▼
            ┌──────────────┐            ┌──────────────┐        ┌──────────────┐
            │ RETORNAR     │            │ FINALIZAR    │        │ CONTINUAR A  │
            │ GENERAL      │            │ COMPETENTE   │        │ EXPERTO      │
            └──────────────┘            └──────────────┘        └──────────────┘
                                                                        │
                                                                        ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│ NIVEL 3: EXPERTO (Threshold: 0.75)                                          │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐           │
│  │ NUCLEOLAR EXPERT │  │ CITO GRAN EXPERT │  │ MITOTIC EXPERT   │           │
│  ├──────────────────┤  ├──────────────────┤  ├──────────────────┤           │
│  │ best_nucleolar   │  │ best_cytoplasmic │  │ best_mitotic     │           │
│  │ _expert.pt       │  │ _speckled_expert │  │ _expert.pt       │           │
│  ├──────────────────┤  ├──────────────────┤  ├──────────────────┤           │
│  │ 3 clases:        │  │ 2 clases:        │  │ 5 clases:        │           │
│  │  • AC-8 Homog    │  │  • AC-19 F.Denso │  │  • AC-24 Centros │           │
│  │  • AC-9 Grumoso  │  │  • AC-20 Fino    │  │  • AC-25 Huso    │           │
│  │  • AC-10 Puntead │  │                  │  │  • AC-26 NuMA    │           │
│  │                  │  │                  │  │  • AC-27 C.Medio │           │
│  │                  │  │                  │  │  • AC-28 Env Cro │           │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘           │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────┐             │
│  │ Decisión:                                                   │             │
│  │                                                             │             │
│  │  ◆ Si modelo no existe    → RETORNAR COMPETENTE + nota     │             │
│  │  ◆ Si confidence < 0.75   → RETORNAR COMPETENTE + nota     │             │
│  │  ◆ Si confidence >= 0.75  → FINALIZAR EXPERTO ✓            │             │
│  └─────────────────────────────────────────────────────────────┘             │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
                    │                                          │
        Confianza baja o sin modelo                   Confianza suficiente
                    │                                          │
                    ▼                                          ▼
            ┌──────────────┐                          ┌──────────────┐
            │ RETORNAR     │                          │ FINALIZAR    │
            │ COMPETENTE   │                          │ EXPERTO ✓    │
            └──────────────┘                          └──────────────┘

┌──────────────────────────────────────────────────────────────────────────────┐
│ RESULTADO FINAL                                                              │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Formato: "AC-X Nombre Completo"                                            │
│                                                                              │
│  Ejemplos:                                                                   │
│   • "AC-0 Negativo"                                    [GENERAL]             │
│   • "AC-1 to AC-14, AC-29 Nuclear"                     [GENERAL]             │
│   • "AC-4/AC-5 Nuclear Granular"                       [COMPETENTE]          │
│   • "AC-18 Citoplasmatico Puntos Discretos"            [EXPERTO*]            │
│   • "AC-20 Citoplasmatico Granular Fino"               [EXPERTO]             │
│   • "AC-24 Centrosoma"                                 [EXPERTO]             │
│                                                                              │
│  + classification_level: "general" | "competente" | "experto"                │
│  + note: Explicación si corresponde                                          │
│  + confidence: Confianza del nivel alcanzado                                 │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘

╔══════════════════════════════════════════════════════════════════════════════╗
║                              CASOS ESPECIALES                                ║
╠══════════════════════════════════════════════════════════════════════════════╣
║                                                                              ║
║  🔸 AC-18 (Citoplasmatico Puntos Discretos)                                  ║
║     • Se detecta en modelo COMPETENTE                                        ║
║     • Pero es clasificación nivel EXPERTO                                    ║
║     • No continúa a nivel experto (ya lo es)                                 ║
║                                                                              ║
║  🔸 MITOTICO                                                                  ║
║     • NO tiene modelo COMPETENTE                                             ║
║     • Va directo de GENERAL → EXPERTO                                        ║
║                                                                              ║
║  🔸 Nuclear Granular (AC-4/AC-5)                                              ║
║     • Existe nivel experto teórico                                           ║
║     • Pero NO fue entrenado                                                  ║
║     • Se finaliza en COMPETENTE con nota                                     ║
║                                                                              ║
║  🔸 Cytoplasmatico Fibrilar (AC-15/16/17)                                     ║
║     • Existe nivel experto teórico                                           ║
║     • Pero NO fue entrenado                                                  ║
║     • Se finaliza en COMPETENTE con nota                                     ║
║                                                                              ║
║  🔸 Confianza Baja                                                            ║
║     • Si cualquier nivel < threshold                                         ║
║     • Se retorna nivel ANTERIOR                                              ║
║     • Se agrega nota explicativa                                             ║
║                                                                              ║
╚══════════════════════════════════════════════════════════════════════════════╝

╔══════════════════════════════════════════════════════════════════════════════╗
║                          OPTIMIZACIONES CLAVE                                ║
╠══════════════════════════════════════════════════════════════════════════════╣
║                                                                              ║
║  ✓ Patches se crean UNA SOLA VEZ                                             ║
║  ✓ Se reutilizan en TODOS los niveles                                        ║
║  ✓ Preprocesamiento eficiente (CLAHE + Filtro)                               ║
║  ✓ Votación adaptativa (detecta clases raras como MITOTICO)                  ║
║  ✓ Código DRY (Don't Repeat Yourself)                                        ║
║  ✓ Logging detallado para debugging                                          ║
║                                                                              ║
╚══════════════════════════════════════════════════════════════════════════════╝
"""

print(FLUJO_CLASIFICACION)
