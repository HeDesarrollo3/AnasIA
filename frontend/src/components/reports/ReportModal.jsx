import React from 'react';
import { colors } from '../../config/colors';
import { formatDateTime } from '../../services/utils/examUtils';
import Button from '../ui/Button';

// Import ISO certification images
import icontecLogo from '../../assets/ICONTEC.png';
import iqnetLogo from '../../assets/IQNet.png';
import iso9001Logo from '../../assets/ISO 9001.png';
import iso14001Logo from '../../assets/ISO 14001.png';
import iso45001Logo from '../../assets/ISO 45001.png';

/**
 * Componente Modal para mostrar el reporte completo de un examen
 * Replica EXACTAMENTE el formato "ORDEN DE SERVICIO" del template HTML original
 */
const ReportModal = ({ isOpen, onClose, examData }) => {
  if (!isOpen || !examData) return null;

  const getCurrentDate = () => {
    return new Date().toLocaleDateString('es-ES');
  };

  const getCurrentTime = () => {
    return new Date().toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handlePrint = () => {
    window.print();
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
          {/* Contenido del reporte idéntico al template */}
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
                      // Si no encuentra la imagen, mostrar texto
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
                      <div style={reportStyles.fieldValue}>{examData.patientName.toUpperCase()}</div>
                    </div>
                  </div>
                  
                  <div style={reportStyles.infoRow}>
                    <div style={reportStyles.infoField}>
                      <label style={reportStyles.label}>SEXO:</label>
                      <div style={reportStyles.fieldValue}>_________</div>
                    </div>
                    <div style={reportStyles.infoField}>
                      <label style={reportStyles.label}>FECHA DE NACIMIENTO:</label>
                      <div style={reportStyles.fieldValue}>___/___/_____</div>
                    </div>
                  </div>
                  
                  <div style={reportStyles.infoRow}>
                    <div style={reportStyles.infoField}>
                      <label style={reportStyles.label}>IDENTIFICACIÓN:</label>
                      <div style={reportStyles.fieldValue}>{examData.patientDocument}</div>
                    </div>
                    <div style={reportStyles.infoField}>
                      <label style={reportStyles.label}>TELÉFONO:</label>
                      <div style={reportStyles.fieldValue}>______________</div>
                    </div>
                  </div>
                  
                  <div style={reportStyles.infoRow}>
                    <div style={reportStyles.infoField}>
                      <label style={reportStyles.label}>MÉDICO:</label>
                      <div style={reportStyles.fieldValue}>__________________________</div>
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
                <div style={reportStyles.dateValue}>{formatDateTime(examData.dateTime)}</div>
              </div>
              <div style={reportStyles.dateField}>
                <label style={reportStyles.dateLabel}>Fecha y hora de resultados</label>
                <div style={reportStyles.dateValue}>{getCurrentDate()} {getCurrentTime()}</div>
              </div>
              <div style={reportStyles.dateField}>
                <label style={reportStyles.dateLabel}>Lugar de entrega</label>
                <div style={reportStyles.dateValue}>EMAIL: CORREO ELECTRÓNICO</div>
              </div>
              <div style={reportStyles.pageInfo}>Página 1 de 1</div>
            </div>
            
            {/* Test Results Section */}
            <div style={reportStyles.testResultsSection}>
              <div style={reportStyles.testTitle}>INMUNOLOGÍA ESPECIAL - PROMÉDICA</div>
              
              <div style={reportStyles.testDetails}>
                <div style={reportStyles.testName}>
                  {examData.testType === 'ANA\'s' ? 'ANTICUERPOS ANTINUCLEARES AUTOMATIZADO' : 'ANTICUERPOS ANCA AUTOMATIZADO'}
                </div>
                <div style={reportStyles.testTechnique}>
                  <span style={reportStyles.techniqueLabel}>Técnica:</span>
                  <span style={reportStyles.techniqueValue}>INMUNOFLUORESCENCIA INDIRECTA (IFI)</span>
                  <span style={reportStyles.testDate}>Fecha y hora de resultados: {getCurrentDate()} {getCurrentTime()}</span>
                </div>
              </div>
              
              <div style={reportStyles.normalValues}>
                <div style={reportStyles.normalValuesTitle}>Valores Normales</div>
                <div style={reportStyles.normalValuesContent}>
                  <div>Negativo</div>
                  <div>Positivo desde dilución 1:80, sujeto a interpretación médica</div>
                </div>
              </div>
              
              <div style={reportStyles.testResultTable}>
                <table style={reportStyles.resultTable}>
                  <tbody>
                    <tr style={reportStyles.resultRow}>
                      <td style={reportStyles.resultLabel}>PATRÓN 1</td>
                      <td style={reportStyles.resultPattern}>
                        {examData.testType === 'ANA\'s' ? 'PATRÓN NUCLEAR HOMOGÉNEO (AC-1)' : 'PATRÓN CITOPLASMÁTICO (c-ANCA)'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              
              <div style={reportStyles.observationsSection}>
                <div style={reportStyles.observationsTitle}>Observaciones:</div>
                <div style={reportStyles.observationsContent}>
                  {examData.observations || 'Sin observaciones adicionales.'}
                </div>
              </div>
            </div>
            
            {/* Signature Section */}
            <div style={reportStyles.signatureSection}>
              <div style={reportStyles.signatureLine}>
                <div style={reportStyles.signatureSpace}></div>
                <div style={reportStyles.signatureInfo}>
                  <div style={reportStyles.signatureName}>María José Rodríguez García</div>
                  <div style={reportStyles.signatureTitle}>Bacterióloga TP: 8234-15</div>
                </div>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div style={reportStyles.reportActions}>
              <Button
                variant="secondary"
                onClick={onClose}
                className="mr-3"
              >
                Cerrar
              </Button>
              <Button
                variant="primary"
                onClick={handlePrint}
              >
                Imprimir
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// Estilos idénticos al template HTML original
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
  logoPlaceholder: {
    height: '95px',
    fontSize: '14px',
    fontWeight: 'bold',
    color: colors.primary.red,
    textAlign: 'center',
    display: 'flex',
    alignItems: 'center',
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
    maxWidth: '150px',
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
  certificationPlaceholder: {
    height: '75px',
    width: 'auto',
    backgroundColor: '#f0f0f0',
    border: '1px solid #ddd',
    borderRadius: '0px',
    fontSize: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0px'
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
  testResultTable: {
    margin: '15px 0'
  },
  resultTable: {
    width: '100%',
    borderCollapse: 'collapse'
  },
  resultRow: {
    borderBottom: '1px solid #e2e8f0'
  },
  resultLabel: {
    fontWeight: 'bold',
    padding: '8px 12px',
    backgroundColor: `rgba(154, 38, 43, 0.1)`,
    color: '#333',
    fontSize: '11px',
    width: '150px'
  },
  resultPattern: {
    padding: '8px 12px',
    fontSize: '11px',
    color: '#333'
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
  signatureSpace: {
    height: '40px',
    borderBottom: '1px solid #333',
    marginBottom: '5px'
  },
  signatureInfo: {
    fontSize: '10px',
    color: '#333'
  },
  signatureName: {
    fontWeight: 'bold',
    marginBottom: '2px'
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
  },
  closeButton: {
    padding: '8px 24px',
    border: `1px solid ${colors.primary.red}`,
    backgroundColor: 'transparent',
    color: colors.primary.red,
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'all 0.2s'
  },
  printButton: {
    padding: '8px 24px',
    border: 'none',
    backgroundColor: colors.primary.red,
    color: 'white',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'all 0.2s'
  }
};

export default ReportModal;