// Funcionalidad del formulario de login
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const remember = document.getElementById('remember').checked;
    
    if (username && password) {
        // Simulación de login exitoso
        alert(`¡Bienvenido, ${username}! ${remember ? '(Sesión recordada)' : ''}`);
        
        // Aquí normalmente se enviarían los datos al servidor
        console.log('Login attempt:', { username, password, remember });
    } else {
        alert('Por favor complete todos los campos requeridos.');
    }
});



// Efectos de interacción mejorados
document.querySelectorAll('.form-input').forEach(input => {
    input.addEventListener('focus', function() {
        this.parentElement.style.transform = 'translateY(-2px)';
    });
    
    input.addEventListener('blur', function() {
        this.parentElement.style.transform = 'translateY(0)';
    });
});