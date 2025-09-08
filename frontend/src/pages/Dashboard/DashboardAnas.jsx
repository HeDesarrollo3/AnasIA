import React from 'react';
import AnalysisPage from '../../components/common/AnalysisPage';

const DashboardAnas = () => {
  const anaPatterns = ['Homogéneo', 'Nucleolar', 'Centromérico', 'Moteado'];
  
  return (
    <AnalysisPage
      title="Clasificación de ANA's"
      description="Cargue imágenes para clasificar patrones de ANA's"
      analysisType="anas"
      patterns={anaPatterns}
    />
  );
};

export default DashboardAnas;
