export declare enum DocumentType {
    CEDULA = "cedula",
    PASAPORTE = "pasaporte",
    CEDULA_EXTRANJERIA = "cedula_extranjeria",
    TARJETA_IDENTIDAD = "tarjeta_identidad",
    REGISTRO_CIVIL = "registro_civil"
}
export declare enum UserRole {
    ADMIN = "admin",
    ESTANDAR = "estandar",
    MODERADOR = "moderador"
}
export declare const DOC_CHOICES: {
    value: DocumentType;
    label: string;
}[];
export declare const ROLE_CHOICES: {
    value: UserRole;
    label: string;
}[];
