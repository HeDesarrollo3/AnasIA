"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ROLE_CHOICES = exports.DOC_CHOICES = exports.UserRole = exports.DocumentType = void 0;
var DocumentType;
(function (DocumentType) {
    DocumentType["CEDULA"] = "cedula";
    DocumentType["PASAPORTE"] = "pasaporte";
    DocumentType["CEDULA_EXTRANJERIA"] = "cedula_extranjeria";
    DocumentType["TARJETA_IDENTIDAD"] = "tarjeta_identidad";
    DocumentType["REGISTRO_CIVIL"] = "registro_civil";
})(DocumentType || (exports.DocumentType = DocumentType = {}));
var UserRole;
(function (UserRole) {
    UserRole["ADMIN"] = "admin";
    UserRole["ESTANDAR"] = "estandar";
    UserRole["MODERADOR"] = "moderador";
})(UserRole || (exports.UserRole = UserRole = {}));
exports.DOC_CHOICES = [
    { value: DocumentType.CEDULA, label: 'Cédula' },
    { value: DocumentType.PASAPORTE, label: 'Pasaporte' },
    { value: DocumentType.CEDULA_EXTRANJERIA, label: 'Cédula de Extranjería' },
    { value: DocumentType.TARJETA_IDENTIDAD, label: 'Tarjeta de Identidad' },
    { value: DocumentType.REGISTRO_CIVIL, label: 'Registro Civil' },
];
exports.ROLE_CHOICES = [
    { value: UserRole.ADMIN, label: 'Administrador' },
    { value: UserRole.ESTANDAR, label: 'Estándar' },
    { value: UserRole.MODERADOR, label: 'Moderador' },
];
//# sourceMappingURL=usuario.types.js.map