// URLs de videos de YouTube que permiten incrustación externa
const musicUrls = {
    "Relajante": "https://www.youtube.com/watch?v=eOqFFeLaduc",
    "Concentracion": "https://www.youtube.com/watch?v=VzmtIUmjkTo",
    "Feliz": "https://www.youtube.com/watch?v=dOa_hC2F30M",
    "RockLoco": "https://www.youtube.com/watch?v=j_QfIe-G-4M"
};

let actosRegistrados = [];
let visionBoardImageUrl = null; // Almacena la URL temporal de la imagen cargada


// --- Funciones de Música (Se mantiene igual) ---

function playMusic(genre) {
    const url = musicUrls[genre];
    
    document.querySelectorAll('.action-btn-music').forEach(btn => btn.classList.remove('active'));
    const selectedButton = document.querySelector(`.action-btn-music[data-genre="${genre}"]`);
    if (selectedButton) {
        selectedButton.classList.add('active');
    }

    if (url) {
        const videoIdMatch = url.match(/(?:\?v=|&v=|youtu\.be\/)([^&]+)/);
        const videoId = videoIdMatch ? videoIdMatch[1] : null;

        if (!videoId) return;

        const playerContainer = document.getElementById('ambiente-inspiracional');

        const iframeHTML = `
            <iframe
                width="100%"
                height="100%"
                src="https://www.youtube.com/embed/${videoId}?autoplay=1&mute=0&rel=0"
                frameborder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowfullscreen>
            </iframe>
        `;

        playerContainer.innerHTML = iframeHTML;
    } else {
        alert(`¡Error! El enlace para el ambiente ${genre} no está definido.`);
    }
}


// --- Función: Agregar Actos Dinámicamente (Se mantiene igual) ---

function agregarActo() {
    const nombreActo = prompt("Ingresa el nombre del Acto (ej: Acto III, Viaje a Japón):");
    if (!nombreActo) return;

    let progreso = prompt(`Ingresa el progreso actual de ${nombreActo} (valor entre 0 y 100):`);
    progreso = parseInt(progreso);
    if (isNaN(progreso) || progreso < 0 || progreso > 100) {
        alert("Progreso inválido. Se usará 0%.");
        progreso = 0;
    }

    const nuevoActoHTML = `
        <div class="meta-item" data-name="${nombreActo}" data-progress="${progreso}">
            <strong>${nombreActo}:</strong>
            <div class="progreso-bar green-bar" style="width: ${progreso}%;"></div>
            <span class="progreso-text">${progreso}%</span>
        </div>
    `;

    const contenedor = document.getElementById('metas-container');
    contenedor.insertAdjacentHTML('beforeend', nuevoActoHTML);

    actosRegistrados.push({ name: nombreActo, progress: progreso });
}


// --- Función de Reporte (Crear Mi Guion) ---

function crearGuion() {
    // 1. Mostrar el reporte y leer datos
    document.getElementById('reporte-final').style.display = 'block';

    const nombre = document.getElementById('nombre').value || 'Protagonista Desconocido';
    const edad = document.getElementById('edad').value || '??';
    const rol = document.getElementById('rol').value || 'En búsqueda';
    const emocion = document.querySelector('.emotion-btn.active')?.textContent || 'En proceso de descubrimiento';
    const cita = document.getElementById('cita').value || 'El futuro está en mis manos.';
    const vision = document.getElementById('vision').value || 'Aún no se ha definido una visión clara...';

    // 2. Proyectar Protagonista y Visión
    document.getElementById('resumen-nombre').textContent = nombre;
    document.getElementById('resumen-edad').textContent = edad;
    document.getElementById('resumen-rol').textContent = rol;
    document.getElementById('resumen-emocion').textContent = emocion;
    document.getElementById('resumen-frase-texto').textContent = cita;
    document.getElementById('resumen-vision-texto').textContent = vision;

    // 3. Proyectar Actos Registrados DINÁMICAMENTE
    const resumenMetasContainer = document.getElementById('resumen-metas');
    resumenMetasContainer.innerHTML = ''; 

    if (actosRegistrados.length === 0) {
        resumenMetasContainer.innerHTML = '<p><em>Aún no has agregado Actos a tu historia.</em></p>';
    } else {
        actosRegistrados.forEach(acto => {
            const p = document.createElement('p');
            p.innerHTML = `<strong>${acto.name}:</strong> ${acto.progress}% completado`;
            resumenMetasContainer.appendChild(p);
        });
    }

    // 4. Inyectar el Tablero de Visión
    const visionBoardContainer = document.getElementById('resumen-tablero-vision');
    visionBoardContainer.innerHTML = ''; 

    if (visionBoardImageUrl) {
        // Si hay una imagen guardada, la inserta
        visionBoardContainer.innerHTML = `<img src="${visionBoardImageUrl}" alt="Tablero de Visión del Cliente" class="vision-image">`;
    } else {
        // Si no hay imagen, muestra un mensaje
        visionBoardContainer.innerHTML = `<p style="color: #6c757d;">No se cargó ninguna imagen para el Tablero de Visión.</p>`;
    }

    // 5. Desplazarse al reporte
    document.getElementById('reporte-final').scrollIntoView({ behavior: 'smooth' });
}


// --- NUEVA FUNCIÓN: Genera el PDF ---

function guardarComoPDF() {
    // 1. Asegurarse de que el reporte esté generado y visible
    crearGuion(); 
    
    const element = document.getElementById('reporte-final');
    
    if (!element || element.style.display === 'none') {
        alert("Por favor, presiona 'Crear Mi Guion' primero para generar el contenido del PDF.");
        return;
    }

    // 2. Configuración del PDF
    const opt = {
        margin:       1,
        filename:     'Mi_Guion_de_Vida.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, logging: true, dpi: 192, letterRendering: true },
        jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    // 3. Clonar el elemento para evitar problemas de estilo
    const elementToPrint = element.cloneNode(true);
    
    // 4. Ejecutar la generación del PDF
    html2pdf().set(opt).from(elementToPrint).save();
}


// --- INICIALIZACIÓN DE LA PÁGINA ---

document.addEventListener('DOMContentLoaded', () => {
    // 1. Conectar botón de Agregar Acto
    const addActoBtn = document.getElementById('add-acto-btn');
    if (addActoBtn) {
        addActoBtn.addEventListener('click', agregarActo);
    }
    
    // 2. Lógica de los botones de emoción
    document.querySelectorAll('.emotion-btn').forEach(button => {
        button.addEventListener('click', function() {
            document.querySelectorAll('.emotion-btn').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // 3. Lógica del "Tablero de Visión" (Carga el archivo y guarda la URL)
    const visionButton = document.getElementById('vision-board-btn');
    const imageInput = document.getElementById('image-upload');

    if (visionButton && imageInput) {
        visionButton.addEventListener('click', function(e) {
            e.preventDefault();
            imageInput.click();
        });

        imageInput.addEventListener('change', function(event) {
            const file = event.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    visionBoardImageUrl = e.target.result; // Guarda la URL
                    alert(`¡Imagen "${file.name}" cargada y lista para mostrarse en el Guion!`);
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // 4. Conectar el botón "Crear Mi Guion"
    const crearGuionBtn = document.getElementById('crear-guion-btn');
    if (crearGuionBtn) {
        crearGuionBtn.addEventListener('click', crearGuion);
    }
    
    // 5. Conectar el botón "Guardar como PDF"
    const pdfBtn = document.getElementById('guardar-pdf-btn');
    if (pdfBtn) {
        pdfBtn.addEventListener('click', guardarComoPDF);
    }
});