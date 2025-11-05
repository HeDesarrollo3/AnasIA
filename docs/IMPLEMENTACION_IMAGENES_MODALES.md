## Flujo Completo de Gestión de Imágenes en Modales

### Diagrama Detallado del Flujo Real

```
═══════════════════════════════════════════════════════════════════════════════
║ FASE 1: ANÁLISIS Y CREACIÓN DE RESULTADOS                                  ║
═══════════════════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────────────────────┐
│ 1.1 USUARIO CARGA IMÁGENES                                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│ AnalysisPage.jsx                                                            │
│ ↓                                                                           │
│ • Usuario selecciona imágenes con <input type="file" multiple>             │
│ • Se almacenan en estado: setImages([{file: File, preview: URL},...])      │
│ • Preview generado con: URL.createObjectURL(file)                          │
│                                                                             │
│ Estado local:                                                               │
│ images: [                                                                   │
│   { file: File(AC1.png), preview: "blob:http://..." },                     │
│   { file: File(AC2.png), preview: "blob:http://..." }                      │
│ ]                                                                           │
└─────────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│ 1.2 ANÁLISIS DE IMÁGENES POR IA                                            │
├─────────────────────────────────────────────────────────────────────────────┤
│ handlePredictImages()                                                       │
│ ↓                                                                           │
│ POST http://localhost:8000/classify (Fast API - IA)                       │
│ FormData: { images: [File, File, ...] }                                    │
│                                                                             │
│ Respuesta IA:                                                               │
│ {                                                                           │
│   predictions: [                                                            │
│     { prediction: "NUCLEAR HOMOGENEO",                                      │
│       confidence: 87.5,                                                     │
│       dilution: "5",                                                        │
│       filename: "AC1.png" },                                                │
│     { prediction: "NUCLEAR GRANULAR",                                       │
│       confidence: 92.3,                                                     │
│       dilution: "5",                                                        │
│       filename: "AC2.png" }                                                 │
│   ]                                                                         │
│ }                                                                           │
│ ↓                                                                           │
│ • Predicciones se almacenan en estado                                      │
│ • Usuario puede revisar/editar resultados antes de guardar                 │
└─────────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│ 1.3 USUARIO DECIDE ACCIÓN                                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│ Opciones disponibles:                                                       │
│                                                                             │
│ ┌─────────────────────┐  ┌─────────────────────┐  ┌────────────────────┐ │
│ │ Validar Después     │  │ Verificar Ahora     │  │ Corregir Ahora     │ │
│ │ status: PENDING     │  │ status: VERIFIED    │  │ status: CORRECTED  │ │
│ └─────────────────────┘  └─────────────────────┘  └────────────────────┘ │
│           ↓                         ↓                        ↓            │
│   Se guardarán tal cual    Se marcarán como       Se abre modal de       │
│   para revisión posterior  verificados            corrección manual      │
└─────────────────────────────────────────────────────────────────────────────┘

═══════════════════════════════════════════════════════════════════════════════
║ FASE 2: GUARDADO DE RESULTADOS Y ARCHIVOS                                  ║
═══════════════════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────────────────────┐
│ 2.1 FRONTEND PREPARA Y ENVÍA DATOS                                         │
├─────────────────────────────────────────────────────────────────────────────┤
│ handleSaveResults() en AnalysisPage.jsx                                     │
│ ↓                                                                           │
│ resultsService.crearResultadosBatchConArchivos(resultData, imageFiles)     │
│                                                                             │
│ Preparación de datos:                                                       │
│ • resultData: {                                                             │
│     patientId: 123,                                                         │
│     userId: 456,                                                            │
│     predictions: [                                                          │
│       { prediction: "NUCLEAR HOMOGENEO",                                    │
│         confidencePercentage: 87.5,                                         │
│         dilution: "5" },                                                    │
│       // ⚠️ SIN imagePath - será generado por el backend                   │
│     ],                                                                      │
│     observations: "Análisis completado",                                    │
│     status: "VERIFIED"                                                      │
│   }                                                                         │
│ • imageFiles: [File(AC1.png), File(AC2.png)]                               │
│                                                                             │
│ FormData construido:                                                        │
│ formData.append('images', File(AC1.png))                                    │
│ formData.append('images', File(AC2.png))                                    │
│ formData.append('data', JSON.stringify(resultData))                        │
│ ↓                                                                           │
│ POST /api/v1/results/batch/with-files                                      │
│ Headers: { 'Content-Type': 'multipart/form-data',                          │
│            'Authorization': 'Bearer <JWT>' }                                │
└─────────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│ 2.2 BACKEND RECIBE Y VALIDA                                                │
├─────────────────────────────────────────────────────────────────────────────┤
│ ResultsController.createBatchWithFiles()                                    │
│ @UseInterceptors(FilesInterceptor('images', 20, {                          │
│   limits: { fileSize: 10MB },                                              │
│   fileFilter: validar MIME types                                           │
│ }))                                                                         │
│ ↓                                                                           │
│ Multer procesa archivos:                                                    │
│ • Usa memoryStorage (archivos en buffer, no en disco temporal)             │
│ • Valida tipos: image/jpeg, image/png, image/bmp, image/tiff              │
│ • Valida tamaños: máx 10MB por archivo                                     │
│ ↓                                                                           │
│ Parsea JSON del campo 'data':                                              │
│ const createBatchDto = JSON.parse(dataString)                              │
│ ↓                                                                           │
│ Validaciones con class-validator:                                          │
│ • CreateBatchResultsWithFilesDto                                           │
│ • Número de archivos = número de predicciones ✓                            │
│ • Cada predicción tiene campos válidos ✓                                   │
└─────────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│ 2.3 GUARDADO DE ARCHIVOS EN DISCO                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│ ResultsService.createBatchWithFiles()                                       │
│ ↓                                                                           │
│ FilesService.savePredictionImages(files)                                    │
│   ↓                                                                         │
│   Para cada archivo:                                                        │
│   • Valida MIME type                                                        │
│   • Valida extensión (.jpg, .jpeg, .png, .bmp, .tiff)                      │
│   • Genera nombre único:                                                    │
│     uuid-timestamp-nombreSanitizado.ext                                     │
│     Ejemplo: "a3d4e5f6-1234567890-AC1_Homogeneo.png"                       │
│   • Sanitiza nombre (quita acentos, caracteres especiales)                 │
│   • Guarda archivo: fs.writeFile('./uploads/predictions/', file.buffer)    │
│   ↓                                                                         │
│   Retorna: ["a3d4e5f6-1234567890-AC1.png",                                 │
│             "b7e8f9g0-1234567891-AC2.png"]                                 │
│                                                                             │
│ ⚠️ Si falla cualquier paso, se hace ROLLBACK:                              │
│    • Elimina archivos ya guardados                                         │
│    • No se crea registro en BD                                             │
│    • Lanza excepción al frontend                                           │
└─────────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│ 2.4 CREACIÓN DE REGISTROS EN BASE DE DATOS                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│ ResultsService (continuación)                                               │
│ ↓                                                                           │
│ Valida paciente existe: Patient.findOne({ patientId })                     │
│ Valida usuario existe: User.findOne({ userId })                            │
│ ↓                                                                           │
│ Crea resultado principal:                                                   │
│ Result.create({                                                             │
│   status: "VERIFIED",                                                       │
│   observations: "Análisis completado",                                      │
│   patientId: 123,                                                           │
│   userId: 456,                                                              │
│   dateAndHour: CURRENT_TIMESTAMP  // Auto-generado                         │
│ })                                                                          │
│ ↓                                                                           │
│ Para cada predicción (i=0 to predictions.length):                          │
│   Prediction.create({                                                       │
│     prediction: "NUCLEAR HOMOGENEO",                                        │
│     confidencePercentage: 87.5,                                            │
│     dilution: "5",                                                          │
│     imagePath: filenames[i],  // ← Usa nombre generado por FilesService    │
│     resultId: savedResult.resultId                                         │
│   })                                                                        │
│                                                                             │
│ Base de Datos SQL Server:                                                  │
│ ┌────────────────────────────────────────────────────────────────────────┐ │
│ │ TABLE: results                                                         │ │
│ │ resultId | dateAndHour         | status   | patientId | userId       │ │
│ │ 789      | 2025-11-04 14:30:00 | VERIFIED | 123       | 456          │ │
│ └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│ ┌────────────────────────────────────────────────────────────────────────┐ │
│ │ TABLE: predictions                                                     │ │
│ │ predictionId | prediction     | confidence | imagePath            | … │ │
│ │ 1            | NUCLEAR HOMO…  | 87.5       | a3d4e5f6-123…AC1.png | … │ │
│ │ 2            | NUCLEAR GRAN…  | 92.3       | b7e8f9g0-123…AC2.png | … │ │
│ └────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│ 2.5 REGISTRO DE TRAZABILIDAD                                               │
├─────────────────────────────────────────────────────────────────────────────┤
│ TraceabilityService.logCreate()                                             │
│ ↓                                                                           │
│ Traceability.create({                                                       │
│   entityType: "RESULT",                                                     │
│   entityId: 789,                                                            │
│   activityType: "CREATE",                                                   │
│   userId: 456,                                                              │
│   details: {                                                                │
│     status: "VERIFIED",                                                     │
│     observations: "...",                                                    │
│     patientId: 123,                                                         │
│     patientFullName: "Juan Pérez",                                          │
│     predictionsCount: 2,                                                    │
│     filesUploaded: 2,                                                       │
│     predictions: [...] // ← Incluye imagePath para cada predicción         │
│   }                                                                         │
│ })                                                                          │
│ ↓                                                                           │
│ Retorna: ResultCreatedDto { resultId, dateAndHour, status }                │
└─────────────────────────────────────────────────────────────────────────────┘

═══════════════════════════════════════════════════════════════════════════════
║ FASE 3: VISUALIZACIÓN DE IMÁGENES EN MODALES                               ║
═══════════════════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────────────────────┐
│ 3.1 USUARIO SOLICITA VER DETALLES                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│ Escenario A: Modal de Examen (ExamDetailModal)                             │
│   • Usuario en: DashboardHome.jsx → Lista de exámenes pendientes           │
│   • Click en: "Ver detalles"                                               │
│   ↓                                                                         │
│   handleViewDetails(exam)                                                   │
│   ↓                                                                         │
│   GET /api/v1/results/:id                                                  │
│                                                                             │
│ Escenario B: Modal de Trazabilidad (RecordDetailModal)                     │
│   • Usuario en: TraceabilityPage.jsx → Historial de cambios                │
│   • Click en: ícono de ojo para ver detalles                               │
│   ↓                                                                         │
│   handleViewDetails(record)                                                 │
│   ↓                                                                         │
│   GET /api/v1/traceability/:id                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│ 3.2 BACKEND PROCESA Y TRANSFORMA DATOS                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│ Para Examen (ResultsService.findByIdDetailed):                             │
│ ↓                                                                           │
│ const result = await Result                                                 │
│   .createQueryBuilder('result')                                             │
│   .leftJoinAndSelect('result.patient', 'patient')                           │
│   .leftJoinAndSelect('result.user', 'user')                                 │
│   .leftJoinAndSelect('result.predictions', 'predictions')                   │
│   .where('result.resultId = :id', { id })                                  │
│   .getOne();                                                                │
│ ↓                                                                           │
│ Mapeo manual a objeto plano:                                               │
│ const detailData = {                                                        │
│   resultId: result.resultId,                                               │
│   dateAndHour: result.dateAndHour,                                         │
│   status: result.status,                                                   │
│   patient: { ... },                                                         │
│   user: { ... },                                                            │
│   predictions: result.predictions.map(pred => ({                           │
│     predictionId: pred.predictionId,                                       │
│     prediction: pred.prediction,                                           │
│     confidencePercentage: pred.confidencePercentage,                       │
│     imagePath: pred.imagePath,  // "a3d4e5f6-123…AC1.png"                 │
│     dilution: pred.dilution                                                │
│   }))                                                                       │
│ };                                                                          │
│ ↓                                                                           │
│ Transformación con class-transformer:                                       │
│ plainToClass(ResultDetailDto, detailData, { excludeExtraneousValues })     │
│   ↓                                                                         │
│   ResultDetailDto contiene:                                                 │
│     @Type(() => PredictionDetailDto) predictions                           │
│   ↓                                                                         │
│   PredictionDetailDto aplica @Transform en imageUrl:                       │
│     @Transform(({ obj }) => {                                              │
│       const apiBaseUrl = process.env.API_BASE_URL || "http://localhost";   │
│       return `${apiBaseUrl}/api/v1/files/predictions/${obj.imagePath}`;    │
│     })                                                                      │
│   ↓                                                                         │
│   Resultado: imageUrl = "http://localhost:8001/api/v1/files/              │
│                           predictions/a3d4e5f6-123…AC1.png"                │
│                                                                             │
│ ⚠️ IMPORTANTE: Este @Transform es CRÍTICO para la visualización            │
└─────────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│ 3.3 RESPUESTA DE LA API AL FRONTEND                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│ HTTP 200 OK                                                                 │
│ Content-Type: application/json                                              │
│                                                                             │
│ Body:                                                                       │
│ {                                                                           │
│   "resultId": 789,                                                          │
│   "dateAndHour": "2025-11-04T14:30:00.000Z",                               │
│   "status": "VERIFIED",                                                     │
│   "observations": "Análisis completado",                                    │
│   "patient": {                                                              │
│     "patientId": 123,                                                       │
│     "fullName": "Juan Pérez",                                               │
│     "documentType": "CC",                                                   │
│     "documentNumber": "1234567890",                                         │
│     ...                                                                     │
│   },                                                                        │
│   "user": {                                                                 │
│     "userId": 456,                                                          │
│     "fullName": "Dra. María García",                                        │
│     "position": "Bacterióloga"                                              │
│   },                                                                        │
│   "predictions": [                                                          │
│     {                                                                       │
│       "predictionId": 1,                                                   │
│       "prediction": "NUCLEAR HOMOGENEO",                                   │
│       "confidencePercentage": 87.5,                                        │
│       "imagePath": "a3d4e5f6-1234567890-AC1_Homogeneo.png",               │
│       "imageUrl": "http://localhost:8001/api/v1/files/predictions/        │
│                    a3d4e5f6-1234567890-AC1_Homogeneo.png", ← ✅ GENERADA  │
│       "dilution": "5"                                                      │
│     },                                                                      │
│     {                                                                       │
│       "predictionId": 2,                                                   │
│       "prediction": "NUCLEAR GRANULAR FINO DENSO",                         │
│       "confidencePercentage": 92.3,                                        │
│       "imagePath": "b7e8f9g0-1234567891-AC2_Granular.png",                │
│       "imageUrl": "http://localhost:8001/api/v1/files/predictions/        │
│                    b7e8f9g0-1234567891-AC2_Granular.png", ← ✅ GENERADA   │
│       "dilution": "5"                                                      │
│     }                                                                       │
│   ]                                                                         │
│ }                                                                           │
└─────────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│ 3.4 RENDERIZADO DEL MODAL Y COMPONENTE DE IMAGEN                           │
├─────────────────────────────────────────────────────────────────────────────┤
│ ExamDetailModal.jsx / RecordDetailModal.jsx                                 │
│ ↓                                                                           │
│ {predictions.map((prediction, index) => (                                   │
│   <div className="...">                                                     │
│     <PredictionImage                                                        │
│       imageUrl={prediction.imageUrl}  ← URL completa de la API             │
│       imagePath={prediction.imagePath} ← Nombre del archivo (fallback)     │
│       alt={`Predicción ${index + 1}`}                                       │
│       className="w-full h-64"  ← Altura 256px                              │
│       showFilename={false}                                                  │
│     />                                                                      │
│   </div>                                                                    │
│ ))}                                                                         │
└─────────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│ 3.5 COMPONENTE PREDICTIONIMAGE CARGA LA IMAGEN                             │
├─────────────────────────────────────────────────────────────────────────────┤
│ PredictionImage.jsx                                                         │
│ ↓                                                                           │
│ useEffect(() => {                                                           │
│   if (!imageUrl) { setImageError(true); return; }                          │
│                                                                             │
│   const loadImage = async () => {                                          │
│     const token = obtenerAccessToken();  // ← JWT desde localStorage       │
│                                                                             │
│     const response = await fetch(imageUrl, {                               │
│       method: 'GET',                                                        │
│       headers: {                                                            │
│         'Authorization': `Bearer ${token}`  // ← Autenticación requerida   │
│       },                                                                    │
│       credentials: 'include'                                                │
│     });                                                                     │
│     ↓                                                                       │
│     GET http://localhost:8001/api/v1/files/predictions/a3d4e5f6-123…png    │
│     ↓                                                                       │
│     if (!response.ok) throw new Error();                                   │
│                                                                             │
│     const blob = await response.blob();  // ← Convierte respuesta a Blob   │
│     const objectUrl = URL.createObjectURL(blob);  // ← Crea URL local      │
│     setBlobUrl(objectUrl);  // ← "blob:http://localhost:5173/abc123..."   │
│   };                                                                        │
│                                                                             │
│   loadImage();                                                              │
│ }, [imageUrl]);                                                             │
│ ↓                                                                           │
│ return (                                                                    │
│   <img                                                                      │
│     src={blobUrl}  ← Blob URL local                                        │
│     alt="Predicción"                                                        │
│     className="w-full h-full object-cover"                                 │
│     onLoad={() => setImageLoaded(true)}                                    │
│     onError={() => setImageError(true)}                                    │
│   />                                                                        │
│ );                                                                          │
│                                                                             │
│ ✅ Usuario ve la imagen renderizada en el modal                            │
└─────────────────────────────────────────────────────────────────────────────┘

═══════════════════════════════════════════════════════════════════════════════
║ RESUMEN DE ARQUITECTURA Y FLUJO DE DATOS                                   ║
═══════════════════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────────────────────┐
│ ALMACENAMIENTO                                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│ • Archivos físicos: ./uploads/predictions/                                 │
│ • Nombres únicos: uuid-timestamp-nombreSanitizado.ext                      │
│ • Base de datos: Solo almacena imagePath (nombre del archivo)              │
│ • URL completa: Generada dinámicamente por @Transform en el DTO            │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ SEGURIDAD                                                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│ • Todos los endpoints protegidos con JWT (PassportJwtAuthGuard)            │
│ • Acceso a archivos requiere autenticación                                 │
│ • CORS configurado para permitir solo orígenes autorizados                 │
│ • Validación de tipos MIME y extensiones                                   │
│ • Límite de tamaño de archivo (10MB)                                       │
│ • Sanitización de nombres de archivo                                       │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ MANEJO DE ERRORES Y ROLLBACK                                               │
├─────────────────────────────────────────────────────────────────────────────┤
│ Si falla guardado de archivos:                                             │
│   → Elimina archivos ya guardados (rollback)                               │
│   → No crea registros en BD                                                │
│   → Retorna error 500 al frontend                                          │
│                                                                             │
│ Si falla creación en BD:                                                    │
│   → Elimina archivos guardados (rollback)                                  │
│   → Retorna error 500 al frontend                                          │
│                                                                             │
│ Si falla carga de imagen en frontend:                                      │
│   → Muestra placeholder con mensaje "Error al cargar"                      │
│   → No bloquea visualización de otros datos                                │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ TRAZABILIDAD                                                                │
├─────────────────────────────────────────────────────────────────────────────┤
│ • Registro completo de creación de resultados                              │
│ • Incluye información del paciente en el registro                          │
│ • Almacena predicciones y archivos en details                              │
│ • Permite auditoría completa de acciones                                   │
│ • RecordDetailModal muestra imágenes desde trazabilidad                    │
│   (las predicciones se almacenan en details.predictions con imagePath)     │
└─────────────────────────────────────────────────────────────────────────────┘
```
