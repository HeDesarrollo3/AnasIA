import React from 'react';
import { 
  // Navegación y UI
  Home, 
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Search,
  User,
  Users,
  
  // Acciones principales
  Upload,
  LogOut,
  Settings,
  
  // Categorías de análisis
  Microscope, 
  FileText, 
  Activity,
  Database,
  
  // Estados y notificaciones
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Info,
  
  // Controles de visibilidad
  Eye, 
  EyeOff
} from 'lucide-react';

// SISTEMA DE TAMAÑOS ESTANDARIZADO
const ICON_SIZES = {
  sm: 16,
  md: 20,
  lg: 24,
  xl: 28,
  xxl: 48
};

const getSizeClasses = (size) => {
  const sizeMap = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
    xl: 'h-7 w-7',
    xxl: 'h-8 w-8'
  };
  return sizeMap[size] || sizeMap.md;
};

// Icono para células ANA (Anticuerpos Antinucleares)
const ANAIcon = ({ size = 'md', color = "currentColor", className = "" }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    className={`${getSizeClasses(size)} ${className}`}
    fill="none" 
    viewBox="0 0 24 24" 
    stroke={color}
    strokeWidth="1.5"
  >
    {/* Cell membrane */}
    <circle cx="12" cy="12" r="8" strokeWidth="1.5"/>
    {/* Nucleus */}
    <circle cx="12" cy="12" r="4" strokeWidth="1.5"/>
    {/* Nucleoli */}
    <circle cx="10.5" cy="11.5" r="1" strokeWidth="1"/>
    <circle cx="13.5" cy="12.5" r="1" strokeWidth="1"/>
    {/* Chromatin */}
    <path strokeWidth="0.75" d="M9 9.5l1.5 1M13.5 14l1.5 1M14.5 9.5l-1 1.5M9.5 14.5l1.5-1" />
  </svg>
);

// Iconos legacy para compatibilidad
const CellIcon = ({ size = 'md', color = "currentColor", className = "" }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    className={`${getSizeClasses(size)} ${className}`}
    fill="none" 
    viewBox="0 0 24 24" 
    stroke={color}
    strokeWidth="1.5"
  >
    <circle cx="12" cy="12" r="9" strokeWidth="1.5"/>
    <circle cx="12" cy="12" r="6" strokeWidth="1.5"/>
    <circle cx="12" cy="12" r="3" strokeWidth="1.5"/>
    <circle cx="12" cy="12" r="1" fill={color}/>
    <path d="M8 8l8 8M16 8l-8 8" strokeWidth="0.5" opacity="0.3"/>
  </svg>
);

// Icono de célula compleja
const CellComplexIcon = ({ size = 'md', color = "currentColor", className = "" }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    className={`${getSizeClasses(size)} ${className}`}
    fill="none" 
    viewBox="0 0 24 24" 
    stroke={color}
    strokeWidth="1.5"
  >
    <circle cx="12" cy="12" r="9" strokeWidth="1.5"/>
    <circle cx="10" cy="10" r="2.5" strokeWidth="1.5"/>
    <circle cx="14" cy="14" r="2.5" strokeWidth="1.5"/>
    <circle cx="12" cy="12" r="1" fill={color}/>
    <path d="M7 7l3 3M17 17l-3-3M17 7l-3 3M7 17l3-3" strokeWidth="0.8" opacity="0.4"/>
  </svg>
);

// COMPONENTES WRAPPER PARA ICONOS DE LUCIDE
const createLucideWrapper = (LucideIcon) => {
  return ({ size = 'md', color = "currentColor", className = "", ...props }) => (
    <LucideIcon 
      size={ICON_SIZES[size]}
      color={color}
      className={className}
      {...props}
    />
  );
};

// Componentes de estado con tamaños configurables
export const IconoExito = createLucideWrapper(CheckCircle);
export const IconoError = createLucideWrapper(XCircle);
export const IconoAdvertencia = createLucideWrapper(AlertTriangle);
export const IconoInfo = createLucideWrapper(Info);

// Componentes para visibilidad
export const EyeIcon = createLucideWrapper(Eye);
export const EyeSlashIcon = createLucideWrapper(EyeOff);

// MAPA PRINCIPAL DE ICONOS
export const Icons = {
  // === NAVEGACIÓN Y UI ===
  home: createLucideWrapper(Home),
  search: createLucideWrapper(Search),
  user: createLucideWrapper(User),
  users: createLucideWrapper(Users),
  chevronLeft: createLucideWrapper(ChevronLeft),
  chevronRight: createLucideWrapper(ChevronRight),
  arrowLeft: createLucideWrapper(ArrowLeft),
  
  // === ANÁLISIS MÉDICO ===
  ana: ANAIcon,
  microscope: createLucideWrapper(Microscope),
  
  // === ACCIONES PRINCIPALES ===
  upload: createLucideWrapper(Upload),
  logout: createLucideWrapper(LogOut),
  settings: createLucideWrapper(Settings),
  
  // === GESTIÓN DE DATOS ===
  reportes: createLucideWrapper(FileText),
  trazabilidad: createLucideWrapper(Activity),
  database: createLucideWrapper(Database),
  
  // === CONTROLES DE VISIBILIDAD ===
  eye: createLucideWrapper(Eye),
  eyeOff: createLucideWrapper(EyeOff),
  
  // === ICONOS LEGACY (compatibilidad) ===
  anas: ANAIcon, // Alias para compatibilidad
  cell: CellIcon,
  cellComplex: CellComplexIcon,
  configuracion: createLucideWrapper(Settings), // Alias para compatibilidad
  usuarios: createLucideWrapper(Users) // Icono para gestión de usuarios
};

// COMPONENTE UNIVERSAL PARA ICONOS
export const Icon = ({ 
  name, 
  size = 'md',
  color = "currentColor", 
  className = "",
  ...props 
}) => {
  const IconComponent = Icons[name];
  
  if (!IconComponent) {
    console.warn(`Icono "${name}" no encontrado en el sistema de iconos`);
    return null;
  }

  return (
    <IconComponent
      size={size}
      color={color}
      className={className}
      {...props}
    />
  );
};

export default Icons;