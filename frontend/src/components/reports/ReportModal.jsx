import React, { useState, useEffect } from 'react';
import { colors } from '../../config/colors';
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';
import PredictionImage from '../ui/PredictionImage';
import reportsService from '../../services/api/reportsService';
import { formatGender, formatDocumentWithNumber, formatDilution, extractShortFilename } from '../../services/utils/constants';
import { formatearSoloFecha } from '../../services/utils/dateUtils';
import { getFormattedClassName } from '../../config/classMapping';

// Import ISO certification images
import icontecLogo from '../../assets/ICONTEC.png';
import iqnetLogo from '../../assets/IQNet.png';
import iso9001Logo from '../../assets/ISO 9001.png';
import iso14001Logo from '../../assets/ISO 14001.png';
import iso45001Logo from '../../assets/ISO 45001.png';

/**
 * Componente Modal para mostrar el reporte completo de un examen médico finalizado
 * Carga los datos desde el backend y muestra:
 * - Información completa del paciente
 * - Médico responsable que verificó/corrigió
 * - Todas las predicciones finales con imágenes
 * - Observaciones del análisis
 */
const ReportModal = ({ isOpen, onClose, reportId }) => {
  const [reportData, setReportData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // Cargar datos del reporte cuando se abre el modal
  useEffect(() => {
    if (isOpen && reportId) {
      loadReportData();
    } else if (!isOpen) {
      // Limpiar datos cuando se cierra
      setReportData(null);
      setLoadError(false);
    }
  }, [isOpen, reportId]);

  const loadReportData = async () => {
    setIsLoading(true);
    setLoadError(false);
    try {
      const data = await reportsService.obtenerReportePorId(reportId);
      setReportData(data);
    } catch (error) {
      console.error('Error al cargar reporte:', error);
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  const getCurrentDate = () => {
    return new Date().toLocaleDateString('es-ES');
  };

  const getCurrentTime = () => {
    return new Date().toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatBirthDate = (dateString) => {
    return formatearSoloFecha(dateString) || '___/___/_____';
  };

  const formatFullDateTime = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatPhoneNumber = (prefix, number) => {
    if (!number) return '';
    return `${prefix || ''} ${number}`.trim();
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div 
          className="bg-white rounded-lg shadow-xl overflow-y-auto"
          style={{
            width: '95%',
            maxWidth: '1000px',
            height: '90vh',
            borderLeft: `6px solid ${colors.primary.red}`
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Contenido del reporte */}
          {isLoading ? (
            <div className="flex justify-center items-center py-20" style={reportStyles.content}>
              <LoadingSpinner />
            </div>
          ) : loadError ? (
            <div className="flex flex-col justify-center items-center py-20 px-8" style={reportStyles.content}>
              <p className="text-gray-600 mb-4">No se pudo cargar el reporte</p>
              <Button variant="secondary" onClick={onClose}>
                Cerrar
              </Button>
            </div>
          ) : reportData ? (
            <div style={reportStyles.content}>
              {/* Header Section */}
              <div style={reportStyles.header}>
                <div style={reportStyles.logoSection}>
                  <div style={reportStyles.logoWithNit}>
                    <img 
                      src="/Higuera Logo Reporte.png" 
                      style={reportStyles.logo}
                      alt="Logo Higuera Escalante"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'block';
                      }}
                    />
                    <div style={reportStyles.nit}>NIT. 800.039.986-8</div>
                  </div>
                </div>
                
                <div style={reportStyles.headerCenterSection}>
                  {/* Service Order Title */}
                  <div style={reportStyles.serviceOrderTitle}>ORDEN DE SERVICIO</div>
                  
                  {/* Patient and Service Info */}
                  <div style={reportStyles.patientServiceInfo}>
                    <div style={reportStyles.infoRow}>
                      <div style={reportStyles.infoField}>
                        <label style={reportStyles.label}>PACIENTE:</label>
                        <div style={reportStyles.fieldValue}>
                          {reportData.patient.fullName.toUpperCase()}
                        </div>
                      </div>
                    </div>
                    
                    <div style={reportStyles.infoRow}>
                      <div style={reportStyles.infoField}>
                        <label style={reportStyles.label}>SEXO:</label>
                        <div style={reportStyles.fieldValue}>
                          {formatGender(reportData.patient.gender)}
                        </div>
                      </div>
                      <div style={reportStyles.infoField}>
                        <label style={reportStyles.label}>FECHA DE NACIMIENTO:</label>
                        <div style={reportStyles.fieldValue}>
                          {formatBirthDate(reportData.patient.birthDate)}
                        </div>
                      </div>
                    </div>
                    
                    <div style={reportStyles.infoRow}>
                      <div style={reportStyles.infoField}>
                        <label style={reportStyles.label}>IDENTIFICACIÓN:</label>
                        <div style={reportStyles.fieldValue}>
                          {formatDocumentWithNumber(reportData.patient.documentType, reportData.patient.documentNumber)}
                        </div>
                      </div>
                      <div style={reportStyles.infoField}>
                        <label style={reportStyles.label}>TELÉFONO:</label>
                        <div style={reportStyles.fieldValue}>
                          {formatPhoneNumber(reportData.patient.phonePrefix, reportData.patient.phoneNumber)}
                        </div>
                      </div>
                    </div>
                    
                    <div style={reportStyles.infoRow}>
                      <div style={reportStyles.infoField}>
                        <label style={reportStyles.label}>MÉDICO:</label>
                        <div style={reportStyles.fieldValue}>
                          {reportData.medic.fullName.toUpperCase()}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div style={reportStyles.certifications}>
                  <img src={icontecLogo} alt="ICONTEC" style={reportStyles.certificationImage} />
                  <img src={iqnetLogo} alt="IQNet" style={reportStyles.certificationImage} />
                  <img src={iso9001Logo} alt="ISO 9001" style={reportStyles.certificationImage} />
                  <img src={iso14001Logo} alt="ISO 14001" style={reportStyles.certificationImage} />
                  <img src={iso45001Logo} alt="ISO 45001" style={reportStyles.certificationImage} />
                </div>
              </div>
              
              {/* Service Dates */}
              <div style={reportStyles.serviceDates}>
                <div style={reportStyles.dateField}>
                  <label style={reportStyles.dateLabel}>Fecha y hora de atención</label>
                  <div style={reportStyles.dateValue}>
                    {formatFullDateTime(reportData.dateAndHour)}
                  </div>
                </div>
                <div style={reportStyles.dateField}>
                  <label style={reportStyles.dateLabel}>Fecha y hora de resultados</label>
                  <div style={reportStyles.dateValue}>
                    {getCurrentDate()} {getCurrentTime()}
                  </div>
                </div>
                <div style={reportStyles.dateField}>
                  <label style={reportStyles.dateLabel}>Lugar de entrega</label>
                  <div style={reportStyles.dateValue}>EMAIL: {reportData.patient.email || 'N/A'}</div>
                </div>
                <div style={reportStyles.pageInfo}>Página 1 de 1</div>
              </div>
              
              {/* Test Results Section */}
              <div style={reportStyles.testResultsSection}>
                <div style={reportStyles.testTitle}>INMUNOLOGÍA ESPECIAL - PROMÉDICA</div>
                
                <div style={reportStyles.testDetails}>
                  <div style={reportStyles.testTechnique}>
                    <span style={reportStyles.techniqueLabel}>Técnica:</span>
                    <span style={reportStyles.techniqueValue}>INMUNOFLUORESCENCIA INDIRECTA (IFI)</span>
                    <span style={reportStyles.testDate}>
                      Fecha y hora de resultados: {getCurrentDate()} {getCurrentTime()}
                    </span>
                  </div>
                </div>
                
                {/* Resultados Finales - El backend ya envía solo las predicciones finales */}
                {reportData.predictions && reportData.predictions.length > 0 && (
                  <>
                    <div style={reportStyles.resultsHeader}>
                      <div style={reportStyles.resultsTitle}>
                        Resultados Finales
                      </div>
                      <div style={reportStyles.resultsCount}>
                        {reportData.predictions.length} {reportData.predictions.length === 1 ? 'patrón identificado' : 'patrones identificados'}
                      </div>
                    </div>
                    
                    {/* Grid de resultados finales con diseño limpio */}
                    <div style={reportStyles.resultsGrid}>
                      {reportData.predictions.map((prediction, index) => {
                        const formattedPattern = getFormattedClassName(prediction.finalPattern);
                        
                        return (
                          <div key={prediction.predictionId} style={reportStyles.resultCard}>
                            {/* Imagen con borde y sombra suave */}
                            <div style={reportStyles.resultImageWrapper}>
                              <PredictionImage
                                imageUrl={prediction.imageUrl}
                                imagePath={prediction.imagePath}
                                alt={`Resultado ${index + 1}`}
                                className="w-full h-full object-cover"
                                showFilename={false}
                              />
                            </div>
                            
                            {/* Información del resultado con diseño limpio */}
                            <div style={reportStyles.resultInfo}>
                              {/* Patrón final destacado */}
                              <div style={reportStyles.resultMainInfo}>
                                <div style={reportStyles.patternLabel}>Patrón Final</div>
                                <div style={reportStyles.patternValue}>{formattedPattern}</div>
                              </div>
                              
                              {/* Información secundaria en línea */}
                              <div style={reportStyles.resultSecondaryInfo}>
                                <div style={reportStyles.infoItem}>
                                  <span style={reportStyles.infoItemLabel}>Dilución:</span>
                                  <span style={reportStyles.infoItemValue}>{formatDilution(prediction.dilution)}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
                
                {/* Observaciones */}
                <div style={reportStyles.observationsSection}>
                  <div style={reportStyles.observationsTitle}>Observaciones:</div>
                  <div style={reportStyles.observationsContent}>
                    {reportData.observations || 'Sin observaciones adicionales.'}
                  </div>
                </div>
              </div>
              
              {/* Signature Section */}
              <div style={reportStyles.signatureSection}>
                <div style={reportStyles.signatureLine}>
                  <div style={reportStyles.signatureInfo}>
                    <div style={reportStyles.signatureName}>{reportData.medic.fullName}</div>
                    <div style={reportStyles.signatureTitle}>
                      TP: {reportData.medic.professionalCard}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div style={reportStyles.reportActions}>
                <Button
                  variant="primary"
                  onClick={onClose}
                  className="ml-auto"
                >
                  Cerrar
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex justify-center items-center py-20" style={reportStyles.content}>
              <p>No se pudieron cargar los datos del reporte</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
// Estilos idénticos al template HTML original con estilos adicionales para predicciones
const reportStyles = {
  content: {
    padding: '20px',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    fontSize: '12px',
    lineHeight: '1.3',
    color: '#333',
    backgroundColor: 'white'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    paddingBottom: '15px',
    borderBottom: `2px solid ${colors.primary.red}`
  },
  logoSection: {
    display: 'flex',
    alignItems: 'center'
  },
  logoWithNit: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center'
  },
  logo: {
    height: '95px',
    width: 'auto',
    marginBottom: '5px'
  },
  nit: {
    fontSize: '11px',
    color: '#333',
    fontWeight: 'bold'
  },
  headerCenterSection: {
    flex: 1,
    margin: '0 20px',
    maxWidth: '400px',
    minWidth: '350px'
  },
  serviceOrderTitle: {
    textAlign: 'left',
    fontSize: '16px',
    fontWeight: 'bold',
    color: colors.primary.red,
    margin: '10px 0',
    textDecoration: 'underline'
  },
  patientServiceInfo: {
    marginBottom: '10px'
  },
  infoRow: {
    display: 'flex',
    gap: '15px',
    marginBottom: '6px',
    alignItems: 'center'
  },
  infoField: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flex: 1
  },
  label: {
    fontWeight: 'bold',
    color: '#333',
    fontSize: '11px',
    whiteSpace: 'nowrap'
  },
  fieldValue: {
    borderBottom: '1px solid #333',
    paddingBottom: '1px',
    minWidth: '100px',
    maxWidth: '450px',
    flex: 1,
    fontSize: '11px'
  },
  certifications: {
    display: 'flex',
    gap: '0px',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    alignSelf: 'center',
    minWidth: '280px'
  },
  certificationImage: {
    height: '75px',
    width: 'auto',
    objectFit: 'contain',
    margin: '0px',
    border: 'none',
    borderRadius: '0px'
  },
  serviceDates: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    margin: '15px 0',
    padding: '10px 0',
    borderTop: '1px solid #e2e8f0',
    borderBottom: '1px solid #e2e8f0'
  },
  dateField: {
    textAlign: 'center',
    flex: 1
  },
  dateLabel: {
    fontSize: '10px',
    color: '#666',
    display: 'block',
    marginBottom: '2px'
  },
  dateValue: {
    fontSize: '11px',
    fontWeight: 'bold',
    color: '#333'
  },
  pageInfo: {
    fontSize: '10px',
    color: '#666'
  },
  testResultsSection: {
    margin: '20px 0'
  },
  testTitle: {
    textAlign: 'center',
    fontSize: '14px',
    fontWeight: 'bold',
    color: colors.primary.red,
    marginBottom: '15px'
  },
  testDetails: {
    marginBottom: '15px'
  },
  testName: {
    fontSize: '12px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '5px'
  },
  testTechnique: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '11px'
  },
  techniqueLabel: {
    fontWeight: 'bold',
    color: '#333'
  },
  techniqueValue: {
    color: '#666'
  },
  testDate: {
    color: '#666',
    fontSize: '10px'
  },
  normalValues: {
    backgroundColor: `rgba(154, 38, 43, 0.05)`,
    padding: '10px',
    borderRadius: '4px',
    marginBottom: '15px'
  },
  normalValuesTitle: {
    fontSize: '11px',
    fontWeight: 'bold',
    color: colors.primary.red,
    marginBottom: '5px'
  },
  normalValuesContent: {
    fontSize: '10px',
    color: '#666',
    lineHeight: '1.4'
  },
  resultsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '20px',
    marginBottom: '16px',
    paddingBottom: '12px',
    borderBottom: `2px solid ${colors.primary.red}`
  },
  resultsTitle: {
    fontSize: '13px',
    fontWeight: 'bold',
    color: colors.primary.red,
    letterSpacing: '0.3px'
  },
  resultsCount: {
    fontSize: '11px',
    fontWeight: '600',
    color: '#666',
    backgroundColor: '#f5f5f5',
    padding: '4px 12px',
    borderRadius: '12px',
    border: '1px solid #e0e0e0'
  },
  resultsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: '20px',
    marginBottom: '24px'
  },
  resultCard: {
    display: 'flex',
    flexDirection: 'column',
    border: '1px solid #e5e7eb',
    borderRadius: '10px',
    overflow: 'hidden',
    backgroundColor: 'white',
    transition: 'all 0.2s ease',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
  },
  resultImageWrapper: {
    aspectRatio: '1',
    backgroundColor: '#f9fafb',
    overflow: 'hidden',
    borderBottom: '1px solid #e5e7eb',
    position: 'relative'
  },
  resultInfo: {
    padding: '14px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  resultMainInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    paddingBottom: '10px',
    borderBottom: '1px solid #f0f0f0'
  },
  patternLabel: {
    fontSize: '9px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    color: '#888'
  },
  patternValue: {
    fontSize: '12px',
    fontWeight: '700',
    color: colors.primary.red,
    lineHeight: '1.3'
  },
  resultSecondaryInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  infoItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px'
  },
  infoItemLabel: {
    fontSize: '10px',
    fontWeight: '600',
    color: '#666'
  },
  infoItemValue: {
    fontSize: '10px',
    color: '#333',
    fontWeight: '500',
    textAlign: 'right',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    maxWidth: '140px'
  },
  observationsSection: {
    margin: '20px 0',
    padding: '15px',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px'
  },
  observationsTitle: {
    fontWeight: 'bold',
    color: colors.primary.red,
    fontSize: '12px',
    marginBottom: '8px'
  },
  observationsContent: {
    fontSize: '11px',
    color: '#333',
    lineHeight: '1.4'
  },
  signatureSection: {
    marginTop: '30px',
    display: 'flex',
    justifyContent: 'flex-end'
  },
  signatureLine: {
    textAlign: 'center',
    width: '250px'
  },
  signatureInfo: {
    fontSize: '10px',
    color: '#333'
  },
  signatureName: {
    fontWeight: 'bold',
    marginBottom: '2px',
    paddingTop: '10px',
    borderTop: '1px solid #333'
  },
  signatureTitle: {
    color: '#666'
  },
  reportActions: {
    display: 'flex',
    justifyContent: 'center',
    marginTop: '20px',
    paddingTop: '15px',
    borderTop: '1px solid #e2e8f0',
    gap: '12px'
  }
};

export default ReportModal;