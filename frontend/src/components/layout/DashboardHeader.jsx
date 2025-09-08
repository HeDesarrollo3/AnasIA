import React from 'react';
import logoImage from '../../assets/logo_INMUNOAI.png';

const DashboardHeader = () => {
  return (
    <div className="absolute top-0 right-0 z-20" style={{ top: '-15px', right: '0px' }}>
      <img 
        src={logoImage} 
        alt="Logo InmunoAI" 
        className="h-32 w-auto"
      />
    </div>
  );
};

export default DashboardHeader;
