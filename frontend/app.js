document.addEventListener('DOMContentLoaded', () => {
     const form = document.getElementById('form-clasificacion');
     const btnClasificar = document.getElementById('btn-clasificar');
     const resultadoContainer = document.getElementById('resultado-container');
     const resultadoContenido = document.getElementById('resultado-contenido');
     const spinner = document.getElementById('spinner');
     const errorContainer = document.getElementById('error-container');

     form.addEventListener('submit', async (e) => {
         e.preventDefault();

         // Deshabilitar botón y mostrar spinner
         btnClasificar.disabled = true;
         btnClasificar.textContent = 'Clasificando...';
         spinner.classList.remove('hidden');
         resultadoContainer.classList.remove('hidden');
         resultadoContenido.innerHTML = '';
         errorContainer.classList.add('hidden');

         const asunto = document.getElementById('asunto').value;
         const remitente = document.getElementById('remitente').value;
         const observaciones = document.getElementById('observaciones').value;

         try {
             const response = await fetch('http://localhost:3000/api/clasificar', {
                 method: 'POST',
                 headers: {
                     'Content-Type': 'application/json'
                 },
                 body: JSON.stringify({ asunto, remitente, observaciones })
             });

             if (!response.ok) {
                 const errorData = await response.json();
                 throw new Error(errorData.error || 'Error en la respuesta del servidor');
             }

             const data = await response.json();
             mostrarResultado(data);

         } catch (error) {
             console.error('Error:', error);
             mostrarError(error.message);
         } finally {
             // Habilitar botón y ocultar spinner
             btnClasificar.disabled = false;
             btnClasificar.textContent = 'Clasificar Documento';
             spinner.classList.add('hidden');
         }
     });

     function mostrarResultado(data) {
         resultadoContenido.innerHTML = `
             <div class="resultado-item">
                 <strong>Código de Serie Sugerido:</strong> ${data.codigo_serie || 'No determinado'}
             </div>
             <div class="resultado-item">
                 <strong>Decisión:</strong> <span style="font-weight: bold; color: ${data.decision === 'NUEVO' ? 'green' : 'blue'};">${data.decision || 'N/A'}</span>
             </div>
             <div class="resultado-item">
                 <strong>Expediente Sugerido:</strong> ${data.expediente_sugerido.nombre_expediente || 'N/A'} (Consecutivo: ${data.expediente_sugerido.consecutivo || 'N/A'})
             </div>
             <div class="resultado-item">
                 <strong>Justificación de la IA:</strong> <em>${data.justificacion || 'Sin justificación.'}</em>
             </div>
         `;
     }

     function mostrarError(mensaje) {
         resultadoContainer.classList.add('hidden');
         errorContainer.textContent = `Error: ${mensaje}`;
         errorContainer.classList.remove('hidden');
     }
 });
