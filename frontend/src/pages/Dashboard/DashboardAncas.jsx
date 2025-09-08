import React from 'react';
import AnalysisPage from '../../components/common/AnalysisPage';

const DashboardAncas = () => {
  const ancaPatterns = ['C-ANCA', 'P-ANCA', 'Atípico', 'Mixto'];
  
  return (
    <AnalysisPage
      title="Clasificación de ANCA's"
      description="Cargue imágenes para clasificar patrones de ANCA's"
      analysisType="ancas"
      patterns={ancaPatterns}
    />
  );
};

export default DashboardAncas;
