// Tour functionality
const tourDialogs = [
    'welcome-dialog',
    'ana-dialog',
    'anca-dialog',
    'reportes-dialog',
    'pendientes-dialog',
    'trazabilidad-dialog',
    'configuracion-dialog',
    'final-dialog'
];

const menuItems = [
    null, // No menu item for welcome dialog
    'menu-ana',
    'menu-anca',
    'menu-reportes',
    'menu-pendientes',
    'menu-trazabilidad',
    'menu-configuracion',
    null // No menu item for final dialog
];

let currentDialogIndex = 0;
const overlay = document.getElementById('tour-overlay');

// Show dialog function
function showDialog(index) {
    // Hide all dialogs
    tourDialogs.forEach(id => {
        document.getElementById(id).classList.remove('active');
    });
    
    // Remove highlight from all menu items
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('highlighted');
    });
    
    // Show current dialog
    if (index >= 0 && index < tourDialogs.length) {
        document.getElementById(tourDialogs[index]).classList.add('active');
        overlay.classList.add('active');
        currentDialogIndex = index;
        
        // Highlight corresponding menu item if exists
        if (menuItems[index]) {
            document.getElementById(menuItems[index]).classList.add('highlighted');
        }
    }
}

// Close tour function
function closeTour() {
    tourDialogs.forEach(id => {
        document.getElementById(id).classList.remove('active');
    });
    
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('highlighted');
    });
    
    overlay.classList.remove('active');
}

// Event listeners for next buttons
document.getElementById('welcome-next').addEventListener('click', () => showDialog(1));
document.getElementById('ana-next').addEventListener('click', () => showDialog(2));
document.getElementById('anca-next').addEventListener('click', () => showDialog(3));
document.getElementById('reportes-next').addEventListener('click', () => showDialog(4));
document.getElementById('pendientes-next').addEventListener('click', () => showDialog(5));
document.getElementById('trazabilidad-next').addEventListener('click', () => showDialog(6));
document.getElementById('configuracion-next').addEventListener('click', () => showDialog(7));
document.getElementById('finish-tour').addEventListener('click', closeTour);

// Event listeners for previous buttons
document.getElementById('ana-prev').addEventListener('click', () => showDialog(0));
document.getElementById('anca-prev').addEventListener('click', () => showDialog(1));
document.getElementById('reportes-prev').addEventListener('click', () => showDialog(2));
document.getElementById('pendientes-prev').addEventListener('click', () => showDialog(3));
document.getElementById('trazabilidad-prev').addEventListener('click', () => showDialog(4));
document.getElementById('configuracion-prev').addEventListener('click', () => showDialog(5));
document.getElementById('final-prev').addEventListener('click', () => showDialog(6));

// Event listeners for close buttons
document.getElementById('close-welcome').addEventListener('click', closeTour);
document.getElementById('close-ana').addEventListener('click', closeTour);
document.getElementById('close-anca').addEventListener('click', closeTour);
document.getElementById('close-reportes').addEventListener('click', closeTour);
document.getElementById('close-pendientes').addEventListener('click', closeTour);
document.getElementById('close-trazabilidad').addEventListener('click', closeTour);
document.getElementById('close-configuracion').addEventListener('click', closeTour);
document.getElementById('close-final').addEventListener('click', closeTour);

// Toggle sidebar
const sidebar = document.getElementById('sidebar');
const contentArea = document.getElementById('content-area');
const toggleSidebar = document.getElementById('toggle-sidebar');
const showSidebarBtn = document.getElementById('show-sidebar-btn');

toggleSidebar.addEventListener('click', function() {
    sidebar.classList.add('collapsed');
    contentArea.classList.add('expanded');
    showSidebarBtn.classList.add('visible');
});

showSidebarBtn.addEventListener('click', function() {
    sidebar.classList.remove('collapsed');
    contentArea.classList.remove('expanded');
    showSidebarBtn.classList.remove('visible');
});

// View switching
const views = {
    'pendientes': document.getElementById('pendientes-view'),
    'ana': document.getElementById('ana-view'),
    'anca': document.getElementById('anca-view'),
    'reportes': document.getElementById('reportes-view'),
    'trazabilidad': document.getElementById('trazabilidad-view'),
    'configuracion': document.getElementById('configuracion-view')
};

function showView(viewId) {
    // Hide all views
    Object.values(views).forEach(view => {
        view.classList.add('hidden');
    });
    
    // Show selected view
    views[viewId].classList.remove('hidden');
    
    // Update active menu item
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    
    document.getElementById(`menu-${viewId}`).classList.add('active');
}

// Menu item click handlers
document.getElementById('menu-pendientes').addEventListener('click', () => showView('pendientes'));
document.getElementById('menu-ana').addEventListener('click', () => showView('ana'));
document.getElementById('menu-anca').addEventListener('click', () => showView('anca'));
document.getElementById('menu-reportes').addEventListener('click', () => showView('reportes'));
document.getElementById('menu-trazabilidad').addEventListener('click', () => showView('trazabilidad'));
document.getElementById('menu-configuracion').addEventListener('click', () => showView('configuracion'));

// Configuration functionality
document.addEventListener('DOMContentLoaded', function() {
    // Configuration page functionality
    if (document.getElementById('configuracion-view')) {
        initializeConfigurationPage();
    }
});

// Initialize configuration page
function initializeConfigurationPage() {
    // Photo upload functionality
    const photoInput = document.getElementById('photo-input');
    const changePhotoBtn = document.getElementById('change-photo-btn');
    const profilePhoto = document.getElementById('profile-photo');
    
    if (changePhotoBtn) {
        changePhotoBtn.addEventListener('click', function() {
            photoInput.click();
        });
    }
    
    if (photoInput) {
        photoInput.addEventListener('change', function() {
            if (this.files && this.files[0]) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    profilePhoto.src = e.target.result;
                    showSuccessDialog('Foto de perfil actualizada correctamente.');
                };
                reader.readAsDataURL(this.files[0]);
            }
        });
    }
    
    // Save personal info button
    const savePersonalInfoBtn = document.getElementById('save-personal-info');
    if (savePersonalInfoBtn) {
        savePersonalInfoBtn.addEventListener('click', function() {
            // Get form values
            const userName = document.getElementById('user-name').value;
            const userEmail = document.getElementById('user-email').value;
            
            // Update profile display
            document.getElementById('profile-name').textContent = userName;
            document.getElementById('profile-email').textContent = userEmail;
            
            // Update sidebar user info
            const sidebarUserName = document.querySelector('.sidebar h1');
            const sidebarUserEmail = document.querySelector('.sidebar p');
            if (sidebarUserName) sidebarUserName.textContent = userName;
            if (sidebarUserEmail) sidebarUserEmail.textContent = userEmail;
            
            showSuccessDialog('Información personal actualizada correctamente.');
        });
    }
    
    // Change password button
    const changePasswordBtn = document.getElementById('change-password-btn');
    if (changePasswordBtn) {
        changePasswordBtn.addEventListener('click', function() {
            const currentPassword = document.getElementById('current-password').value;
            const newPassword = document.getElementById('new-password').value;
            const confirmPassword = document.getElementById('confirm-password').value;
            
            // Simple validation
            if (!currentPassword || !newPassword || !confirmPassword) {
                showConfirmDialog('Todos los campos de contraseña son obligatorios.', () => {});
                return;
            }
            
            if (newPassword !== confirmPassword) {
                showConfirmDialog('Las contraseñas nuevas no coinciden.', () => {});
                return;
            }
            
            // Clear password fields
            document.getElementById('current-password').value = '';
            document.getElementById('new-password').value = '';
            document.getElementById('confirm-password').value = '';
            
            showSuccessDialog('Contraseña actualizada correctamente.');
        });
    }
    
    // Save appearance settings
    const saveAppearanceBtn = document.getElementById('save-appearance');
    if (saveAppearanceBtn) {
        saveAppearanceBtn.addEventListener('click', function() {
            const selectedTheme = document.querySelector('input[name="theme"]:checked').value;
            const fontSize = document.getElementById('font-size').value;
            
            // Apply theme (demo only - would normally save to user preferences)
            document.querySelectorAll('input[name="theme"]').forEach(radio => {
                if (radio.checked) {
                    radio.closest('label').querySelector('div').classList.replace('border-gray-300', 'border-primary');
                } else {
                    radio.closest('label').querySelector('div').classList.replace('border-primary', 'border-gray-300');
                }
            });
            
            showSuccessDialog('Preferencias de apariencia guardadas correctamente.');
        });
    }
    
    // Initialize theme selection borders
    document.querySelectorAll('input[name="theme"]').forEach(radio => {
        if (radio.checked) {
            radio.closest('label').querySelector('div').classList.replace('border-gray-300', 'border-primary');
        }
        
        radio.addEventListener('change', function() {
            document.querySelectorAll('input[name="theme"]').forEach(r => {
                const border = r.closest('label').querySelector('div');
                if (r.checked) {
                    border.classList.replace('border-gray-300', 'border-primary');
                } else {
                    border.classList.replace('border-primary', 'border-gray-300');
                }
            });
        });
    });
    
    // Initialize notification toggles
    const notificationToggles = document.querySelectorAll('#email-notifications, #browser-notifications, #pending-alerts');
    notificationToggles.forEach(toggle => {
        toggle.addEventListener('change', function() {
            const type = this.id.replace('-notifications', '').replace('-alerts', '');
            const status = this.checked ? 'activadas' : 'desactivadas';
            showSuccessDialog(`Notificaciones de ${type} ${status}.`);
        });
    });
}

// Initialize tour
showDialog(0);

// Traceability (Trazabilidad) functionality
const searchTraceabilityBtn = document.getElementById('search-traceability');
const userNameInput = document.getElementById('username-search');
const patientTraceabilityInput = document.getElementById('patient-traceability');
const testTypeSelect = document.getElementById('test-type-select');
const dateFromInput = document.getElementById('date-from');
const dateToInput = document.getElementById('date-to');
const traceabilityTableBody = document.getElementById('traceability-table-body');
const noTraceabilityResults = document.getElementById('no-traceability-results');

// Sample data for traceability demonstration
const traceabilityData = [
    {
        id: 1,
        userName: 'Juan Pérez',
        userId: 'jperez',
        dateTime: '2025-05-15 09:30',
        patientName: 'María Rodríguez',
        testType: 'ANA\'s',
        result: 'POSITIVO - 95%',
        validation: 'Verificado',
        observations: 'Patrón homogéneo con alta intensidad de fluorescencia.',
        images: ['#file:ANA.jpg', '#file:CENTROMERE.jpg']
    },
    {
        id: 2,
        userName: 'Laura González',
        userId: 'lgonzalez',
        dateTime: '2025-05-15 10:15',
        patientName: 'Juan Pérez',
        testType: 'ANCA\'s',
        result: 'NEGATIVO - 87%',
        validation: 'Verificado',
        observations: 'No se observan patrones significativos.',
        images: ['#file:ANA.jpg', '#file:CENTROMERE.jpg']
    },
    {
        id: 3,
        userName: 'Carlos Ramírez',
        userId: 'cramirez',
        dateTime: '2025-05-14 11:00',
        patientName: 'Carlos Gómez',
        testType: 'ANA\'s',
        result: 'POSITIVO - 78%',
        validation: 'Verificado',
        observations: 'Patrón nucleolar visible en algunas células.',
        images: ['#file:ANA.jpg', '#file:CENTROMERE.jpg']
    },
    {
        id: 4,
        userName: 'Juan Pérez',
        userId: 'jperez',
        dateTime: '2025-05-14 11:45',
        patientName: 'Ana Martínez',
        testType: 'ANCA\'s',
        result: 'POSITIVO - 92%',
        validation: 'Pendiente',
        observations: 'Pendiente de validación.',
        images: ['#file:ANA.jpg']
    },
    {
        id: 5,
        userName: 'Laura González',
        userId: 'lgonzalez',
        dateTime: '2025-05-13 14:30',
        patientName: 'Pedro Sánchez',
        testType: 'ANA\'s',
        result: 'NEGATIVO - 89%',
        validation: 'Verificado',
        observations: 'Sin hallazgos relevantes.',
        images: ['#file:ANA.jpg', '#file:CENTROMERE.jpg']
    },
    {
        id: 6,
        userName: 'Carlos Ramírez',
        userId: 'cramirez',
        dateTime: '2025-05-13 15:45',
        patientName: 'Lucía Fernández',
        testType: 'ANCA\'s',
        result: 'POSITIVO - 96%',
        validation: 'Verificado',
        observations: 'Patrón característico de vasculitis.',
        images: ['#file:ANA.jpg', '#file:CENTROMERE.jpg']
    },
    {
        id: 7,
        userName: 'Marta Jiménez',
        userId: 'mjimenez',
        dateTime: '2025-05-12 09:15',
        patientName: 'Roberto Mendoza',
        testType: 'ANA\'s',
        result: 'POSITIVO - 91%',
        validation: 'Verificado',
        observations: 'Patrón homogéneo bien definido.',
        images: ['#file:ANA.jpg', '#file:CENTROMERE.jpg']
    },
    {
        id: 8,
        userName: 'Javier López',
        userId: 'jlopez',
        dateTime: '2025-05-12 10:30',
        patientName: 'Carolina Restrepo',
        testType: 'ANCA\'s',
        result: 'NEGATIVO - 82%',
        validation: 'Pendiente',
        observations: 'Requiere revisión adicional.',
        images: ['#file:ANCA.jpg']
    },
    {
        id: 9,
        userName: 'Ana García',
        userId: 'agarcia',
        dateTime: '2025-05-11 11:20',
        patientName: 'Fernando Díaz',
        testType: 'ANA\'s',
        result: 'POSITIVO - 88%',
        validation: 'Verificado',
        observations: 'Patrón centromérico claro.',
        images: ['#file:ANA.jpg', '#file:CENTROMERE.jpg']
    },
    {
        id: 10,
        userName: 'Miguel Torres',
        userId: 'mtorres',
        dateTime: '2025-05-11 14:45',
        patientName: 'Valentina Castro',
        testType: 'ANCA\'s',
        result: 'NEGATIVO - 79%',
        validation: 'Verificado',
        observations: 'Resultado confirmado por microscopia convencional.',
        images: ['#file:ANCA.jpg']
    },
    {
        id: 11,
        userName: 'Laura González',
        userId: 'lgonzalez',
        dateTime: '2025-05-10 09:00',
        patientName: 'Gabriel Herrera',
        testType: 'ANA\'s',
        result: 'POSITIVO - 94%',
        validation: 'Verificado',
        observations: 'Patrón nuclear punteado fino.',
        images: ['#file:ANA.jpg', '#file:CENTROMERE.jpg']
    },
    {
        id: 12,
        userName: 'Juan Pérez',
        userId: 'jperez',
        dateTime: '2025-05-10 11:30',
        patientName: 'Isabel Moreno',
        testType: 'ANCA\'s',
        result: 'POSITIVO - 90%',
        validation: 'Pendiente',
        observations: 'Pendiente confirmación con ELISA.',
        images: ['#file:ANCA.jpg']
    },
    {
        id: 13,
        userName: 'Sofia Vargas',
        userId: 'svargas',
        dateTime: '2025-05-09 10:15',
        patientName: 'Andrés Molina',
        testType: 'ANA\'s',
        result: 'NEGATIVO - 84%',
        validation: 'Verificado',
        observations: 'No se detectan anticuerpos específicos.',
        images: ['#file:ANA.jpg']
    },
    {
        id: 14,
        userName: 'Adriana Ortiz',
        userId: 'aortiz',
        dateTime: '2025-05-09 15:20',
        patientName: 'Camilo Soto',
        testType: 'ANCA\'s',
        result: 'POSITIVO - 86%',
        validation: 'Verificado',
        observations: 'Patrón C-ANCA característico.',
        images: ['#file:ANCA.jpg', '#file:CANCA.jpg']
    },
    {
        id: 15,
        userName: 'Pedro Martínez',
        userId: 'pmartinez',
        dateTime: '2025-05-08 09:45',
        patientName: 'Daniela Ríos',
        testType: 'ANA\'s',
        result: 'POSITIVO - 93%',
        validation: 'Verificado',
        observations: 'Patrón nuclear definido con alta intensidad.',
        images: ['#file:ANA.jpg', '#file:NUCLEAR.jpg']
    },
    {
        id: 16,
        userName: 'Carlos Ramírez',
        userId: 'cramirez',
        dateTime: '2025-05-08 14:00',
        patientName: 'José Duarte',
        testType: 'ANCA\'s',
        result: 'NEGATIVO - 81%',
        validation: 'Pendiente',
        observations: 'Requiere análisis complementarios.',
        images: ['#file:ANCA.jpg']
    },
    {
        id: 17,
        userName: 'Ana García',
        userId: 'agarcia',
        dateTime: '2025-05-07 10:30',
        patientName: 'Catalina López',
        testType: 'ANA\'s',
        result: 'POSITIVO - 89%',
        validation: 'Verificado',
        observations: 'Patrón nucleolar prominente.',
        images: ['#file:ANA.jpg', '#file:NUCLEOLAR.jpg']
    },
    {
        id: 18,
        userName: 'Javier López',
        userId: 'jlopez',
        dateTime: '2025-05-07 13:15',
        patientName: 'Luisa Morales',
        testType: 'ANCA\'s',
        result: 'POSITIVO - 97%',
        validation: 'Verificado',
        observations: 'Patrón P-ANCA distintivo.',
        images: ['#file:ANCA.jpg', '#file:PANCA.jpg']
    },
    {
        id: 19,
        userName: 'María Calderón',
        userId: 'mcalderon',
        dateTime: '2025-05-06 09:20',
        patientName: 'Santiago Ospina',
        testType: 'ANA\'s',
        result: 'NEGATIVO - 83%',
        validation: 'Verificado',
        observations: 'Sin patrones anormales detectados.',
        images: ['#file:ANA.jpg']
    },
    {
        id: 20,
        userName: 'David Guzmán',
        userId: 'dguzman',
        dateTime: '2025-05-06 16:00',
        patientName: 'Paula Quintero',
        testType: 'ANCA\'s',
        result: 'POSITIVO - 85%',
        validation: 'Pendiente',
        observations: 'Se sugiere correlación con clínica.',
        images: ['#file:ANCA.jpg']
    },
    {
        id: 21,
        userName: 'Laura González',
        userId: 'lgonzalez',
        dateTime: '2025-05-05 11:45',
        patientName: 'Ricardo Bermúdez',
        testType: 'ANA\'s',
        result: 'POSITIVO - 92%',
        validation: 'Verificado',
        observations: 'Patrón membranoso periférico.',
        images: ['#file:ANA.jpg', '#file:MEMRANOUS.jpg']
    },
    {
        id: 22,
        userName: 'Carlos Ramírez',
        userId: 'cramirez',
        dateTime: '2025-05-05 14:30',
        patientName: 'Elena Torres',
        testType: 'ANCA\'s',
        result: 'NEGATIVO - 86%',
        validation: 'Verificado',
        observations: 'No se observan patrones típicos de ANCA.',
        images: ['#file:ANCA.jpg']
    },
    {
        id: 23,
        userName: 'Juan Pérez',
        userId: 'jperez',
        dateTime: '2025-05-04 09:00',
        patientName: 'Héctor Rojas',
        testType: 'ANA\'s',
        result: 'POSITIVO - 90%',
        validation: 'Pendiente',
        observations: 'Pendiente de revisión por especialista.',
        images: ['#file:ANA.jpg', '#file:CENTROMERE.jpg']
    },
    {
        id: 24,
        userName: 'Marta Jiménez',
        userId: 'mjimenez',
        dateTime: '2025-05-04 13:00',
        patientName: 'Ángela Navarro',
        testType: 'ANCA\'s',
        result: 'POSITIVO - 94%',
        validation: 'Verificado',
        observations: 'Patrón mixto con predominio C-ANCA.',
        images: ['#file:ANCA.jpg', '#file:CANCA.jpg']
    },
    {
        id: 25,
        userName: 'Sofia Vargas',
        userId: 'svargas',
        dateTime: '2025-05-03 10:20',
        patientName: 'Manuel Vargas',
        testType: 'ANA\'s',
        result: 'NEGATIVO - 88%',
        validation: 'Verificado',
        observations: 'Sin evidencia de autoanticuerpos significativos.',
        images: ['#file:ANA.jpg']
    },
    {
        id: 26,
        userName: 'Pedro Martínez',
        userId: 'pmartinez',
        dateTime: '2025-05-03 15:45',
        patientName: 'Diana Cárdenas',
        testType: 'ANCA\'s',
        result: 'POSITIVO - 91%',
        validation: 'Pendiente',
        observations: 'Pendiente correlación con síntomas clínicos.',
        images: ['#file:ANCA.jpg', '#file:PANCA.jpg']
    },
    {
        id: 27,
        userName: 'Ana García',
        userId: 'agarcia',
        dateTime: '2025-05-02 09:30',
        patientName: 'Javier Medina',
        testType: 'ANA\'s',
        result: 'POSITIVO - 96%',
        validation: 'Verificado',
        observations: 'Patrón centromérico de alta intensidad.',
        images: ['#file:ANA.jpg', '#file:CENTROMERE.jpg']
    },
    {
        id: 28,
        userName: 'Miguel Torres',
        userId: 'mtorres',
        dateTime: '2025-05-02 14:15',
        patientName: 'Carmen Zúñiga',
        testType: 'ANCA\'s',
        result: 'NEGATIVO - 85%',
        validation: 'Verificado',
        observations: 'Resultado confirmado mediante doble lectura.',
        images: ['#file:ANCA.jpg']
    },
    {
        id: 29,
        userName: 'Laura González',
        userId: 'lgonzalez',
        dateTime: '2025-05-01 11:00',
        patientName: 'Roberto Salazar',
        testType: 'ANA\'s',
        result: 'POSITIVO - 87%',
        validation: 'Verificado',
        observations: 'Patrón moteado fino con intensidad moderada.',
        images: ['#file:ANA.jpg', '#file:SPECKLED.jpg']
    },
    {
        id: 30,
        userName: 'Javier López',
        userId: 'jlopez',
        dateTime: '2025-05-01 16:30',
        patientName: 'Marcela Ochoa',
        testType: 'ANCA\'s',
        result: 'POSITIVO - 93%',
        validation: 'Pendiente',
        observations: 'Patrón atípico, requiere confirmación.',
        images: ['#file:ANCA.jpg']
    }
];

// Search traceability data function
function searchTraceabilityData() {
    const username = userNameInput.value.trim().toLowerCase();
    const patientName = patientTraceabilityInput.value.trim().toLowerCase();
    const testType = testTypeSelect.value;
    const dateFrom = dateFromInput.value;
    const dateTo = dateToInput.value;
    
    const filteredData = traceabilityData.filter(item => {
        if (username && !item.userName.toLowerCase().includes(username) && !item.userId.toLowerCase().includes(username)) {
            return false;
        }
        
        if (patientName && !item.patientName.toLowerCase().includes(patientName)) {
            return false;
        }
        
        if (testType && testType !== 'all' && item.testType !== testType) {
            return false;
        }
        
        if (dateFrom) {
            const itemDate = new Date(item.dateTime.split(' ')[0]);
            const fromDate = new Date(dateFrom);
            if (itemDate < fromDate) {
                return false;
            }
        }
        
        if (dateTo) {
            const itemDate = new Date(item.dateTime.split(' ')[0]);
            const toDate = new Date(dateTo);
            if (itemDate > toDate) {
                return false;
            }
        }
        
        return true;
    });
    
    displayTraceabilityResults(filteredData);
}

// Display traceability results function
function displayTraceabilityResults(data) {
    traceabilityTableBody.innerHTML = '';
    
    if (data.length === 0) {
        noTraceabilityResults.classList.remove('hidden');
        return;
    }
    
    noTraceabilityResults.classList.add('hidden');
    
    data.forEach(item => {
        const row = document.createElement('tr');
        row.className = 'table-row border-b';
        
        // User name cell
        const userNameCell = document.createElement('td');
        userNameCell.className = 'py-3 px-4 text-sm text-gray-700';
        userNameCell.textContent = item.userName;
        
        // User ID cell
        const userIdCell = document.createElement('td');
        userIdCell.className = 'py-3 px-4 text-sm text-gray-700';
        userIdCell.textContent = item.userId;
        
        // Date time cell
        const dateTimeCell = document.createElement('td');
        dateTimeCell.className = 'py-3 px-4 text-sm text-gray-700';
        dateTimeCell.textContent = item.dateTime;
        
        // Patient name cell
        const patientNameCell = document.createElement('td');
        patientNameCell.className = 'py-3 px-4 text-sm text-gray-700';
        patientNameCell.textContent = item.patientName;
        
        // Test type cell
        const testTypeCell = document.createElement('td');
        testTypeCell.className = 'py-3 px-4 text-sm text-gray-700';
        testTypeCell.textContent = item.testType;
        
        // Result cell
        const resultCell = document.createElement('td');
        resultCell.className = 'py-3 px-4 text-sm';
        
        const resultBadge = document.createElement('span');
        resultBadge.className = 'badge';
        resultBadge.textContent = item.result;
        
        const percentageMatch = item.result.match(/(\d+)%/);
        if (percentageMatch && percentageMatch[1]) {
            const percentage = parseInt(percentageMatch[1]);
            setBadgeColorByPercentage(resultBadge, percentage);
        }
        
        resultCell.appendChild(resultBadge);
        
        // Validation cell
        const validationCell = document.createElement('td');
        validationCell.className = 'py-3 px-4 text-sm';
        
        const validationBadge = document.createElement('span');
        validationBadge.className = `badge ${item.validation === 'Verificado' ? 'badge-success' : 'badge-warning'}`;
        validationBadge.textContent = item.validation;
        
        validationCell.appendChild(validationBadge);
        
        // Actions cell
        const actionsCell = document.createElement('td');
        actionsCell.className = 'py-3 px-4 text-sm flex space-x-2';
        
        const generatePdfBtn = document.createElement('button');
        generatePdfBtn.className = 'btn-primary py-1 px-3 rounded-md text-xs';
        generatePdfBtn.textContent = 'Generar PDF';
        generatePdfBtn.addEventListener('click', () => showPdfPreviewFromTrace(item));
        
        const viewDetailsBtn = document.createElement('button');
        viewDetailsBtn.className = 'btn-outline py-1 px-3 rounded-md text-xs';
        viewDetailsBtn.textContent = 'Ver detalles';
        viewDetailsBtn.addEventListener('click', () => viewTraceabilityDetails(item));
        
        actionsCell.appendChild(generatePdfBtn);
        actionsCell.appendChild(viewDetailsBtn);
        
        // Add all cells to the row
        row.appendChild(userNameCell);
        row.appendChild(userIdCell);
        row.appendChild(dateTimeCell);
        row.appendChild(patientNameCell);
        row.appendChild(testTypeCell);
        row.appendChild(resultCell);
        row.appendChild(validationCell);
        row.appendChild(actionsCell);
        
        traceabilityTableBody.appendChild(row);
    });
}

// Show PDF preview function specific for traceability
function showPdfPreviewFromTrace(traceData) {
    // Convert traceability data to exam data format and reuse existing function
    const examData = {
        patientName: traceData.patientName,
        document: "N/A", // We don't have the document in trace data
        dateTime: traceData.dateTime,
        test: traceData.testType,
        result: traceData.result,
        validated: traceData.validation === 'Verificado',
        observations: traceData.observations,
        images: traceData.images
    };
    
    showPdfPreview(examData);
}

// View traceability details function
function viewTraceabilityDetails(traceData) {
    // Show custom dialog with details
    const detailsDialog = document.createElement('div');
    detailsDialog.className = 'tour-dialog';
    detailsDialog.style.width = '80%';
    detailsDialog.style.maxWidth = '600px';
    
    detailsDialog.innerHTML = `
        <div class="flex justify-between items-center mb-4">
            <h3 class="text-xl font-bold primary-color">Detalles de Trazabilidad</h3>
            <button class="text-gray-400 hover:text-gray-600 close-details">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414 1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
                </svg>
            </button>
        </div>
        
        <div class="grid grid-cols-2 gap-4 mb-4">
            <div>
                <p class="text-sm text-gray-500">Usuario:</p>
                <p class="font-medium">${traceData.userName} (${traceData.userId})</p>
            </div>
            <div>
                <p class="text-sm text-gray-500">Fecha y hora:</p>
                <p class="font-medium">${traceData.dateTime}</p>
            </div>
            <div>
                <p class="text-sm text-gray-500">Paciente:</p>
                <p class="font-medium">${traceData.patientName}</p>
            </div>
            <div>
                <p class="text-sm text-gray-500">Tipo de prueba:</p>
                <p class="font-medium">${traceData.testType}</p>
            </div>
            <div>
                <p class="text-sm text-gray-500">Resultado:</p>
                <p class="font-medium">${traceData.result}</p>
            </div>
            <div>
                <p class="text-sm text-gray-500">Estado de validación:</p>
                <p class="font-medium">${traceData.validation}</p>
            </div>
        </div>
        
        <div class="mb-4">
            <p class="text-sm text-gray-500">Observaciones:</p>
            <p class="font-medium">${traceData.observations || 'Sin observaciones'}</p>
        </div>
        
        <div class="flex justify-end mt-6">
            <button class="btn-primary py-2 px-4 rounded-md close-details">Cerrar</button>
        </div>
    `;
    
    document.body.appendChild(detailsDialog);
    overlay.classList.add('active');
    detailsDialog.classList.add('active');
    
    // Set up event listeners for close buttons
    const closeButtons = detailsDialog.querySelectorAll('.close-details');
    closeButtons.forEach(button => {
        button.addEventListener('click', () => {
            detailsDialog.remove();
            overlay.classList.remove('active');
        });
    });
}

// Add event listener for search button
if (searchTraceabilityBtn) {
    searchTraceabilityBtn.addEventListener('click', searchTraceabilityData);
}

// Export PDF button functionality for traceability
const exportTraceabilityBtn = document.getElementById('export-traceability');
if (exportTraceabilityBtn) {
    exportTraceabilityBtn.addEventListener('click', () => {
        alert('Exportando datos de trazabilidad a Excel...');
        // Here you would implement actual export logic
    });
}

// File upload functionality for ANA's
const anaFileInput = document.getElementById('ana-file-input');
const anaDropzone = document.getElementById('ana-dropzone');
const anaPreviewContainer = document.getElementById('ana-preview-container');
const anaPreviewGrid = document.getElementById('ana-preview-grid');
const anaClearBtn = document.getElementById('ana-clear-btn');
const anaAnalyzeBtn = document.getElementById('ana-analyze-btn');
const anaResultsContainer = document.getElementById('ana-results-container');
const anaResultsGrid = document.getElementById('ana-results-grid');
const anaValidateLaterBtn = document.getElementById('ana-validate-later-btn');
let anaConfirmResultsBtn = document.getElementById('ana-confirm-results-btn');

// Handle file selection
anaFileInput.addEventListener('change', function() {
    if (this.files.length > 0) {
        showAnaPreview(this.files);
    }
});

// Handle drag and drop
anaDropzone.addEventListener('dragover', function(e) {
    e.preventDefault();
    this.classList.add('active');
});

anaDropzone.addEventListener('dragleave', function() {
    this.classList.remove('active');
});

anaDropzone.addEventListener('drop', function(e) {
    e.preventDefault();
    this.classList.remove('active');
    if (e.dataTransfer.files.length > 0) {
        showAnaPreview(e.dataTransfer.files);
    }
});

// Show preview of selected files
function showAnaPreview(files) {
    anaPreviewGrid.innerHTML = '';
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            
            reader.onload = function(e) {
                const previewCard = document.createElement('div');
                previewCard.className = 'bg-white p-4 rounded-lg shadow-sm';
                
                const previewImg = document.createElement('img');
                previewImg.src = e.target.result;
                previewImg.className = 'image-preview';
                
                const fileName = document.createElement('p');
                fileName.className = 'text-sm text-gray-600 image-file-name';
                fileName.textContent = file.name;
                
                previewCard.appendChild(previewImg);
                previewCard.appendChild(fileName);
                anaPreviewGrid.appendChild(previewCard);
            };
            
            reader.readAsDataURL(file);
        }
    }
    
    anaPreviewContainer.classList.remove('hidden');
}

// Clear selected files
anaClearBtn.addEventListener('click', function() {
    anaFileInput.value = '';
    anaPreviewGrid.innerHTML = '';
    anaPreviewContainer.classList.add('hidden');
});

// Analyze images
anaAnalyzeBtn.addEventListener('click', function() {
    // Simulate analysis with loading state
    this.disabled = true;
    this.textContent = 'Analizando...';
    
    setTimeout(() => {
        showAnaResults();
        this.disabled = false;
        this.textContent = 'Analizar imágenes';
    }, 2000);
});

// Show analysis results
function showAnaResults() {
    anaResultsGrid.innerHTML = '';
    
    // Get all preview images
    const previewImages = anaPreviewGrid.querySelectorAll('.image-preview');
    const fileNames = anaPreviewGrid.querySelectorAll('p');
    
    // Create result cards
    for (let i = 0; i < previewImages.length; i++) {
        const resultCard = document.createElement('div');
        resultCard.className = 'bg-white p-4 rounded-lg shadow-md result-card';
        
        const resultImg = document.createElement('img');
        resultImg.src = previewImages[i].src;
        resultImg.className = 'image-preview';
        
        const fileName = document.createElement('p');
        fileName.className = 'text-sm text-gray-600 image-file-name mb-2';
        fileName.textContent = fileNames[i].textContent;
        
        // Generate random result (for demo purposes)
        const isPositive = Math.random() > 0.5;
        // Generate confidence between 40-100% to demonstrate all color categories
        const confidence = Math.floor(Math.random() * 61) + 40; // 40-100%
        
        const resultBadge = document.createElement('div');
        resultBadge.className = 'badge mt-2';
        resultBadge.textContent = `${isPositive ? 'POSITIVO' : 'NEGATIVO'} - ${confidence}%`;
        
        // Apply color based on percentage threshold
        setBadgeColorByPercentage(resultBadge, confidence);
        
        resultCard.appendChild(resultImg);
        resultCard.appendChild(fileName);
        resultCard.appendChild(resultBadge);
        anaResultsGrid.appendChild(resultCard);
    }
    
    anaResultsContainer.classList.remove('hidden');
}

// Validate later button
anaValidateLaterBtn.addEventListener('click', function() {
    // Simulate saving to pending list
    alert('Los resultados se han guardado en la lista de pendientes para validación posterior.');
    
    // Reset the form
    anaFileInput.value = '';
    anaPreviewGrid.innerHTML = '';
    anaPreviewContainer.classList.add('hidden');
    anaResultsContainer.classList.add('hidden');
    document.getElementById('ana-observations').value = '';
});

// Confirm results button - Replace with custom dialog
anaConfirmResultsBtn.addEventListener('click', function() {
    // Show custom confirmation dialog
    showConfirmDialog('¿Está seguro que desea confirmar estos resultados?', (confirmed) => {
        if (confirmed) {
            // Show success dialog
            showSuccessDialog('Los resultados han sido confirmados y guardados correctamente.');
            
            // Replace confirm button with generate PDF button
            replaceWithPdfButton('ana');
        }
    });
});

// Function to handle generating PDF
function handleGeneratePDF(testType) {
    alert(`Generando PDF para los resultados de ${testType === 'ana' ? 'ANA\'s' : 'ANCA\'s'}...`);
    // Here you would implement actual PDF generation logic
}

// Function to replace confirm button with PDF button
function replaceWithPdfButton(testType) {
    const confirmBtn = testType === 'ana' ? anaConfirmResultsBtn : ancaConfirmResultsBtn;
    
    // Change button text and style
    confirmBtn.textContent = 'Generar PDF';
    
    // Remove old event listeners by cloning the node
    const newButton = confirmBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newButton, confirmBtn);
    
    // Add new event listener for PDF generation
    if (testType === 'ana') {
        anaConfirmResultsBtn = newButton;
        anaConfirmResultsBtn.addEventListener('click', () => handleGeneratePDF('ana'));
    } else {
        ancaConfirmResultsBtn = newButton;
        ancaConfirmResultsBtn.addEventListener('click', () => handleGeneratePDF('anca'));
    }
}

// File upload functionality for ANCA's (similar to ANA's)
const ancaFileInput = document.getElementById('anca-file-input');
const ancaDropzone = document.getElementById('anca-dropzone');
const ancaPreviewContainer = document.getElementById('anca-preview-container');
const ancaPreviewGrid = document.getElementById('anca-preview-grid');
const ancaClearBtn = document.getElementById('anca-clear-btn');
const ancaAnalyzeBtn = document.getElementById('anca-analyze-btn');
const ancaResultsContainer = document.getElementById('anca-results-container');
const ancaResultsGrid = document.getElementById('anca-results-grid');
const ancaValidateLaterBtn = document.getElementById('anca-validate-later-btn');
let ancaConfirmResultsBtn = document.getElementById('anca-confirm-results-btn');

// Handle file selection
ancaFileInput.addEventListener('change', function() {
    if (this.files.length > 0) {
        showAncaPreview(this.files);
    }
});

// Handle drag and drop
ancaDropzone.addEventListener('dragover', function(e) {
    e.preventDefault();
    this.classList.add('active');
});

ancaDropzone.addEventListener('dragleave', function() {
    this.classList.remove('active');
});

ancaDropzone.addEventListener('drop', function(e) {
    e.preventDefault();
    this.classList.remove('active');
    if (e.dataTransfer.files.length > 0) {
        showAncaPreview(e.dataTransfer.files);
    }
});

// Show preview of selected files
function showAncaPreview(files) {
    ancaPreviewGrid.innerHTML = '';
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            
            reader.onload = function(e) {
                const previewCard = document.createElement('div');
                previewCard.className = 'bg-white p-4 rounded-lg shadow-sm';
                
                const previewImg = document.createElement('img');
                previewImg.src = e.target.result;
                previewImg.className = 'image-preview';
                
                const fileName = document.createElement('p');
                fileName.className = 'text-sm text-gray-600 image-file-name';
                fileName.textContent = file.name;
                
                previewCard.appendChild(previewImg);
                previewCard.appendChild(fileName);
                ancaPreviewGrid.appendChild(previewCard);
            };
            
            reader.readAsDataURL(file);
        }
    }
    
    ancaPreviewContainer.classList.remove('hidden');
}

// Clear selected files
ancaClearBtn.addEventListener('click', function() {
    ancaFileInput.value = '';
    ancaPreviewGrid.innerHTML = '';
    ancaPreviewContainer.classList.add('hidden');
});

// Analyze images
ancaAnalyzeBtn.addEventListener('click', function() {
    // Simulate analysis with loading state
    this.disabled = true;
    this.textContent = 'Analizando...';
    
    setTimeout(() => {
        showAncaResults();
        this.disabled = false;
        this.textContent = 'Analizar imágenes';
    }, 2000);
});

// Show analysis results for ANCA's
function showAncaResults() {
    ancaResultsGrid.innerHTML = '';
    
    // Get all preview images
    const previewImages = ancaPreviewGrid.querySelectorAll('.image-preview');
    const fileNames = ancaPreviewGrid.querySelectorAll('p');
    
    // Create result cards
    for (let i = 0; i < previewImages.length; i++) {
        const resultCard = document.createElement('div');
        resultCard.className = 'bg-white p-4 rounded-lg shadow-md result-card';
        
        const resultImg = document.createElement('img');
        resultImg.src = previewImages[i].src;
        resultImg.className = 'image-preview';
        
        const fileName = document.createElement('p');
        fileName.className = 'text-sm text-gray-600 image-file-name mb-2';
        fileName.textContent = fileNames[i].textContent;
        
        // Generate random result (for demo purposes)
        const isPositive = Math.random() > 0.5;
        // Generate confidence between 40-100% to demonstrate all color categories
        const confidence = Math.floor(Math.random() * 61) + 40; // 40-100%
        
        const resultBadge = document.createElement('div');
        resultBadge.className = 'badge mt-2';
        resultBadge.textContent = `${isPositive ? 'POSITIVO' : 'NEGATIVO'} - ${confidence}%`;
        
        // Apply color based on percentage threshold
        setBadgeColorByPercentage(resultBadge, confidence);
        
        resultCard.appendChild(resultImg);
        resultCard.appendChild(fileName);
        resultCard.appendChild(resultBadge);
        ancaResultsGrid.appendChild(resultCard);
    }
    
    ancaResultsContainer.classList.remove('hidden');
}

// Validate later button
ancaValidateLaterBtn.addEventListener('click', function() {
    // Simulate saving to pending list
    alert('Los resultados se han guardado en la lista de pendientes para validación posterior.');
    
    // Reset the form
    ancaFileInput.value = '';
    ancaPreviewGrid.innerHTML = '';
    ancaPreviewContainer.classList.add('hidden');
    ancaResultsContainer.classList.add('hidden');
    document.getElementById('anca-observations').value = '';
});

// Confirm results button for ANCA's - Replace with custom dialog
ancaConfirmResultsBtn.addEventListener('click', function() {
    // Show custom confirmation dialog
    showConfirmDialog('¿Está seguro que desea confirmar estos resultados?', (confirmed) => {
        if (confirmed) {
            // Show success dialog
            showSuccessDialog('Los resultados han sido confirmados y guardados correctamente.');
            
            // Replace confirm button with generate PDF button
            replaceWithPdfButton('anca');
        }
    });
});

// Custom dialog management
const confirmDialog = document.getElementById('confirm-dialog');
const confirmMessage = document.getElementById('confirm-message');
const confirmOkBtn = document.getElementById('confirm-ok');
const confirmCancelBtn = document.getElementById('confirm-cancel');
const closeConfirmBtn = document.getElementById('close-confirm');

const successDialog = document.getElementById('success-dialog');
const successMessage = document.getElementById('success-message');
const successOkBtn = document.getElementById('success-ok');
const closeSuccessBtn = document.getElementById('close-success');

// Store current row data for processing after confirmation
let currentVerificationData = null;

// Functions to show/hide the custom dialogs
function showConfirmDialog(message, callback) {
    confirmMessage.textContent = message;
    overlay.classList.add('active');
    confirmDialog.classList.add('active');
    
    // Set up the confirm button event handler
    const handleConfirm = () => {
        hideConfirmDialog();
        callback(true);
        confirmOkBtn.removeEventListener('click', handleConfirm);
    };
    
    // Set up the cancel button event handler
    const handleCancel = () => {
        hideConfirmDialog();
        callback(false);
        confirmCancelBtn.removeEventListener('click', handleCancel);
        closeConfirmBtn.removeEventListener('click', handleCancel);
    };
    
    confirmOkBtn.addEventListener('click', handleConfirm);
    confirmCancelBtn.addEventListener('click', handleCancel);
    closeConfirmBtn.addEventListener('click', handleCancel);
}

function hideConfirmDialog() {
    confirmDialog.classList.remove('active');
    overlay.classList.remove('active');
}

function showSuccessDialog(message) {
    successMessage.textContent = message;
    overlay.classList.add('active');
    successDialog.classList.add('active');
    
    const handleClose = () => {
        hideSuccessDialog();
        successOkBtn.removeEventListener('click', handleClose);
        closeSuccessBtn.removeEventListener('click', handleClose);
    };
    
    successOkBtn.addEventListener('click', handleClose);
    closeSuccessBtn.addEventListener('click', handleClose);
}

function hideSuccessDialog() {
    successDialog.classList.remove('active');
    overlay.classList.remove('active');
}

// Function to handle verification button clicks
function handleVerifyButtonClick(event) {
    const row = event.target.closest('tr');
    const patientName = row.querySelector('td:first-child').textContent;
    const testType = row.querySelector('td:nth-child(4)').textContent;
    
    // Show custom confirmation dialog
    showConfirmDialog(`¿Estás seguro que deseas verificar los resultados de ${testType} para ${patientName}?`, (confirmed) => {
        if (confirmed) {
            // If user confirmed, show success dialog
            showSuccessDialog(`Los resultados de ${patientName} han sido verificados correctamente.`);
        }
    });
}

// Function to handle view details button clicks
function handleViewDetailsButtonClick(event) {
    const row = event.target.closest('tr');
    const patientName = row.querySelector('td:first-child').textContent;
    const patientId = row.querySelector('td:nth-child(2)').textContent;
    const testType = row.querySelector('td:nth-child(4)').textContent;
    
    // Redirect to a details page with query parameters
    window.location.href = `examen-detalle.html?paciente=${encodeURIComponent(patientName)}&cedula=${encodeURIComponent(patientId)}&tipo=${encodeURIComponent(testType)}`;
}

// Apply color coding to existing badge elements and add event listeners to buttons
document.addEventListener('DOMContentLoaded', function() {
    
    // Process all result badges to apply proper color coding
    document.querySelectorAll('.badge').forEach(badge => {
        const resultText = badge.textContent;
        const percentageMatch = resultText.match(/(\d+)%/);
        
        if (percentageMatch && percentageMatch[1]) {
            const percentage = parseInt(percentageMatch[1]);
            setBadgeColorByPercentage(badge, percentage);
        }
    });
    
    // Add event listeners to all verify buttons
    document.querySelectorAll('.table-row .btn-primary').forEach(button => {
        button.addEventListener('click', handleVerifyButtonClick);
    });
    
    // Add event listeners to all view details buttons
    document.querySelectorAll('.table-row .btn-outline').forEach(button => {
        button.addEventListener('click', handleViewDetailsButtonClick);
    });
});

// Color-coding based on percentage function
function setBadgeColorByPercentage(badgeElement, percentage) {
    // Remove existing color classes
    badgeElement.classList.remove('badge-success', 'badge-warning', 'badge-danger');
    
    // Add appropriate class based on percentage
    if (percentage >= 80) {
        badgeElement.classList.add('badge-success');
    } else if (percentage >= 60 && percentage < 80) {
        badgeElement.classList.add('badge-warning');
    } else {
        badgeElement.classList.add('badge-danger');
    }
}

// Reports functionality
const searchPatientBtn = document.getElementById('search-patient');
const patientNameInput = document.getElementById('patient-name');
const patientDocumentInput = document.getElementById('patient-document');
const reportResultsSection = document.getElementById('report-results');
const reportResultsBody = document.getElementById('report-results-body');
const noResultsMessage = document.getElementById('no-results-message');

// Sample data for demonstration purposes
const sampleExams = [
    {
        id: 1,
        patientName: 'María Rodríguez',
        document: '1098765432',
        dateTime: '2025-05-15 09:30',
        test: 'ANA\'s',
        result: 'POSITIVO - 95%',
        validated: true,
        images: ['#file:ANA.jpg', '#file:CENTROMERE.jpg'],
        observations: 'Patrón homogéneo con alta intensidad de fluorescencia.'
    },
    {
        id: 2,
        patientName: 'Juan Pérez',
        document: '1087654321',
        dateTime: '2025-05-15 10:15',
        test: 'ANCA\'s',
        result: 'NEGATIVO - 87%',
        validated: true,
        images: ['#file:ANA.jpg', '#file:CENTROMERE.jpg'],
        observations: 'No se observan patrones significativos.'
    },
    {
        id: 3,
        patientName: 'Carlos Gómez',
        document: '1076543210',
        dateTime: '2025-05-15 11:00',
        test: 'ANA\'s',
        result: 'POSITIVO - 78%',
        validated: true,
        images: ['#file:ANA.jpg', '#file:CENTROMERE.jpg'],
        observations: 'Patrón nucleolar visible en algunas células.'
    },
    {
        id: 4,
        patientName: 'Ana Martínez',
        document: '1065432109',
        dateTime: '2025-05-15 11:45',
        test: 'ANCA\'s',
        result: 'POSITIVO - 92%',
        validated: false,
        images: ['#file:ANA.jpg'],
        observations: 'Pendiente de validación.'
    }
];

// Search patient exams
searchPatientBtn.addEventListener('click', function() {
    const nameQuery = patientNameInput.value.trim().toLowerCase();
    const documentQuery = patientDocumentInput.value.trim().toLowerCase();
    
    const results = sampleExams.filter(exam => {
        if (nameQuery && !exam.patientName.toLowerCase().includes(nameQuery)) {
            return false;
        }
        
        if (documentQuery && !exam.document.toLowerCase().includes(documentQuery)) {
            return false;
        }
        
        return true;
    });
    
    displaySearchResults(results, nameQuery, documentQuery);
});

// Display search results
function displaySearchResults(results, nameQuery, documentQuery) {
    reportResultsSection.classList.remove('hidden');
    reportResultsBody.innerHTML = '';
    
    if (results.length === 0) {
        noResultsMessage.classList.remove('hidden');
        return;
    }
    
    noResultsMessage.classList.add('hidden');
    
    results.forEach(exam => {
        const row = document.createElement('tr');
        row.className = 'table-row border-b';
        
        // Patient name cell
        const nameCell = document.createElement('td');
        nameCell.className = 'py-3 px-4 text-sm text-gray-700';
        nameCell.innerHTML = highlightSearchTerm(exam.patientName, nameQuery);
        
        // Document cell
        const docCell = document.createElement('td');
        docCell.className = 'py-3 px-4 text-sm text-gray-700';
        docCell.innerHTML = highlightSearchTerm(exam.document, documentQuery);
        
        // Date/time cell
        const dateCell = document.createElement('td');
        dateCell.className = 'py-3 px-4 text-sm text-gray-700';
        dateCell.textContent = exam.dateTime;
        
        // Test cell
        const testCell = document.createElement('td');
        testCell.className = 'py-3 px-4 text-sm text-gray-700';
        testCell.textContent = exam.test;
        
        // Result cell
        const resultCell = document.createElement('td');
        resultCell.className = 'py-3 px-4 text-sm';
        
        // Create badge for result
        const resultBadge = document.createElement('span');
        resultBadge.className = 'badge';
        resultBadge.textContent = exam.result;
        
        // Get percentage from result string
        const percentageMatch = exam.result.match(/(\d+)%/);
        if (percentageMatch && percentageMatch[1]) {
            const percentage = parseInt(percentageMatch[1]);
            setBadgeColorByPercentage(resultBadge, percentage);
        }
        
        resultCell.appendChild(resultBadge);
        
        // Actions cell
        const actionsCell = document.createElement('td');
        actionsCell.className = 'py-3 px-4 text-sm';
        
        const generatePdfBtn = document.createElement('button');
        generatePdfBtn.className = 'btn-primary py-1 px-3 rounded-md text-xs';
        generatePdfBtn.textContent = 'Generar PDF';
        generatePdfBtn.addEventListener('click', () => showPdfPreview(exam));
        
        actionsCell.appendChild(generatePdfBtn);
        
        // Add cells to row
        row.appendChild(nameCell);
        row.appendChild(docCell);
        row.appendChild(dateCell);
        row.appendChild(testCell);
        row.appendChild(resultCell);
        row.appendChild(actionsCell);
        
        reportResultsBody.appendChild(row);
    });
}

// Highlight search terms in results
function highlightSearchTerm(text, query) {
    if (!query) {
        return text;
    }
    
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<span class="search-highlight">$1</span>');
}

// PDF Preview Dialog
function showPdfPreview(examData) {
    // Create PDF preview dialog
    const pdfDialog = document.createElement('div');
    pdfDialog.className = 'tour-dialog pdf-preview higuera-report';
    pdfDialog.style.width = '95%';
    pdfDialog.style.maxWidth = '1000px';
    pdfDialog.style.height = '90vh';
    
    // Format current date
    const currentDate = new Date().toLocaleDateString('es-CO');
    const currentTime = new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
    
    // PDF Content
    pdfDialog.innerHTML = `
        <div class="higuera-report-content">
            <!-- Header Section -->
            <div class="higuera-header">
                <div class="higuera-logo-section">
                    <div class="logo-with-nit">
                        <img src="Higuera Logo Reporte.png" class="higuera-logo" alt="Logo Higuera Escalante">
                        <div class="higuera-nit">NIT. 800.039.986-8</div>
                    </div>
                </div>
                
                <div class="header-center-section">
                    <!-- Service Order Title -->
                    <div class="service-order-title">ORDEN DE SERVICIO</div>
                    
                    <!-- Patient and Service Info -->
                    <div class="patient-service-info">
                        <div class="info-row">
                            <div class="info-field">
                                <label>PACIENTE:</label>
                                <div class="field-value">${examData.patientName.toUpperCase()}</div>
                            </div>
                        </div>
                        
                        <div class="info-row">
                            <div class="info-field">
                                <label>SEXO:</label>
                                <div class="field-value">_________</div>
                            </div>
                            <div class="info-field">
                                <label>FECHA DE NACIMIENTO:</label>
                                <div class="field-value">___/___/_____</div>
                            </div>
                        </div>
                        
                        <div class="info-row">
                            <div class="info-field">
                                <label>IDENTIFICACIÓN:</label>
                                <div class="field-value">${examData.document}</div>
                            </div>
                            <div class="info-field">
                                <label>TELÉFONO:</label>
                                <div class="field-value">______________</div>
                            </div>
                        </div>
                        
                        <div class="info-row">
                            <div class="info-field">
                                <label>MÉDICO:</label>
                                <div class="field-value">__________________________</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="higuera-certifications">
                    <img src="Normas ISO/ICONTEC.png" class="certification-logo" alt="ICONTEC">
                    <img src="Normas ISO/IQNet.png" class="certification-logo" alt="IQNet">
                    <img src="Normas ISO/ISO 9001.png" class="certification-logo" alt="ISO 9001">
                    <img src="Normas ISO/ISO 14001.png" class="certification-logo" alt="ISO 14001">
                    <img src="Normas ISO/ISO 45001.png" class="certification-logo" alt="ISO 45001">
                </div>
            </div>
            
            <!-- Service Dates -->
            <div class="service-dates">
                <div class="date-field">
                    <label>Fecha y hora de atención</label>
                    <div class="date-value">${examData.dateTime}</div>
                </div>
                <div class="date-field">
                    <label>Fecha y hora de resultados</label>
                    <div class="date-value">${currentDate} ${currentTime}</div>
                </div>
                <div class="date-field">
                    <label>Lugar de entrega</label>
                    <div class="date-value">EMAIL: CORREO ELECTRÓNICO</div>
                </div>
                <div class="page-info">Página 1 de 1</div>
            </div>
            
            <!-- Test Results Section -->
            <div class="test-results-section">
                <div class="test-title">INMUNOLOGÍA ESPECIAL - PROMÉDICA</div>
                
                <div class="test-details">
                    <div class="test-name">ANTICUERPOS ANTINUCLEARES AUTOMATIZADO</div>
                    <div class="test-technique">
                        <span class="technique-label">Técnica:</span>
                        <span class="technique-value">INMUNOFLUORESCENCIA INDIRECTA (IFI)</span>
                        <span class="test-date">Fecha y hora de resultados: ${currentDate} ${currentTime}</span>
                    </div>
                </div>
                
                <div class="normal-values">
                    <div class="normal-values-title">Valores Normales</div>
                    <div class="normal-values-content">
                        <div>Negativo</div>
                        <div>Positivo desde dilución 1:80, sujeto a interpretación médica</div>
                    </div>
                </div>
                
                <div class="test-result-table">
                    <table class="result-table">
                        <tr class="result-row">
                            <td class="result-label">PATRÓN 1</td>
                            <td class="result-pattern">PATRÓN NUCLEAR HOMOGÉNEO (AC-1)</td>
                        </tr>
                    </table>
                </div>
                
                <div class="observations-section">
                    <div class="observations-title">Observaciones:</div>
                    <div class="observations-content">${examData.observations || 'Sin observaciones adicionales.'}</div>
                </div>
            </div>
            
            <!-- Signature Section -->
            <div class="signature-section">
                <div class="signature-line">
                    <div class="signature-space"></div>
                    <div class="signature-info">
                        <div class="signature-name">María José Rodríguez García</div>
                        <div class="signature-title">Bacterióloga TP: 8234-15</div>
                    </div>
                </div>
            </div>
            
            <!-- Action Buttons -->
            <div class="report-actions no-print">
                <button class="btn-outline py-2 px-6 rounded-md mr-3 close-pdf-btn">Cerrar</button>
                <button class="btn-primary py-2 px-6 rounded-md print-pdf-btn">Imprimir</button>
            </div>
        </div>
    `;
    
    // Show dialog
    document.body.appendChild(pdfDialog);
    overlay.classList.add('active');
    pdfDialog.classList.add('active');
    
    // Set up event listeners for buttons
    const closePdfBtn = pdfDialog.querySelector('.close-pdf-btn');
    const printPdfBtn = pdfDialog.querySelector('.print-pdf-btn');
    
    closePdfBtn.addEventListener('click', () => {
        pdfDialog.remove();
        overlay.classList.remove('active');
    });
    
    printPdfBtn.addEventListener('click', () => {
        window.print();
    });
}

// Initialize tour
showDialog(0);