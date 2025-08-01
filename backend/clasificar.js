// Módulo 3.2: Contenido de /backend/clasificar.js (Versión Mejorada)
 require('dotenv').config();
 const express = require('express');
 const fetch = require('node-fetch');
 const fs = require('fs').promises;
 const path = require('path');

 const app = express();
 const PORT = 3000;
 const API_KEY = process.env.GEMINI_API_KEY;

 // --- Mejoras de Seguridad y Eficiencia ---
 const allowedOrigin = 'http://127.0.0.1:5500'; // Origen específico para Live Server
 let cgcaDataCache = null; // Caché para el CGCA

 app.use(express.json());
 app.use((req, res, next) => {
     res.header('Access-Control-Allow-Origin', allowedOrigin); // CORS más seguro
     res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
     next();
 });

 // Función para cargar datos en caché al iniciar
 async function cargarDatosEnCache() {
     try {
         cgcaDataCache = JSON.parse(await fs.readFile(path.join(__dirname, '../datos/cgca.json'), 'utf8'));
         console.log("Cuadro de Clasificación cargado en caché.");
     } catch (error) {
         console.error("Error fatal: No se pudo cargar el archivo cgca.json.", error);
         process.exit(1); // Detiene la aplicación si el archivo principal no se puede leer
     }
 }

 // Endpoint principal optimizado
 app.post('/api/clasificar', async (req, res) => {
     try {
         const { asunto } = req.body;
         // Sanitización simple de entradas para remover caracteres potencialmente dañinos
         const sanitizedAsunto = asunto.replace(/[^a-zA-Z0-9\s.,-]/g, '');
         console.log("Recibiendo solicitud para clasificar:", sanitizedAsunto);

         const expedientesData = JSON.parse(await fs.readFile(path.join(__dirname, '../datos/expedientes.json'), 'utf8'));

         // --- Prompt Optimizado para una Sola Llamada ---
         const promptUnificado = `
             Rol: Eres un experto archivista del CECAN. Tu misión es analizar un documento y devolver un único objeto JSON con su clasificación y la decisión sobre el expediente.
             Contexto 1 (Cuadro de Clasificación): ${JSON.stringify(cgcaDataCache)}
             Contexto 2 (Expedientes existentes): ${JSON.stringify(expedientesData)}
             Tarea: Analiza el siguiente documento y realiza dos acciones en orden:
             1. Determina el 'codigo_serie' correcto basándote en el Contexto 1.
             2. Compara el asunto con los expedientes existentes para ese 'codigo_serie' (del Contexto 2) y decide si es 'NUEVO' o 'EXISTENTE'.
             Documento:
             - Asunto: "${sanitizedAsunto}"
             Salida Requerida (formato JSON estricto, sin texto adicional):
             {
               "codigo_serie": "...",
               "decision": "EXISTENTE" o "NUEVO",
               "expediente_sugerido": { "consecutivo": X, "nombre_expediente": "..." },
               "justificacion": "Breve explicación de tu decisión."
             }`;

         const resultadoFinalStr = await llamarGemini(promptUnificado);
         const resultadoFinal = parsearRespuestaIA(resultadoFinalStr);

         // Validar que el código de serie devuelto es válido
         const serieValida = cgcaDataCache.some(s => s.series.some(serie => serie.codigo === resultadoFinal.codigo_serie));
         if (!serieValida) {
             throw new Error(`La IA sugirió un código de serie inválido: ${resultadoFinal.codigo_serie}`);
         }

         // Si es un expediente nuevo, calculamos el siguiente consecutivo y guardamos
         if (resultadoFinal.decision === "NUEVO") {
             const expedientesEnSerie = expedientesData[resultadoFinal.codigo_serie] || [];
             const ultimoConsecutivo = expedientesEnSerie.reduce((max, exp) => Math.max(max, exp.consecutivo), 0);
             resultadoFinal.expediente_sugerido.consecutivo = ultimoConsecutivo + 1;

             if (!expedientesData[resultadoFinal.codigo_serie]) {
                 expedientesData[resultadoFinal.codigo_serie] = [];
             }
             expedientesData[resultadoFinal.codigo_serie].push(resultadoFinal.expediente_sugerido);

             await fs.writeFile(path.join(__dirname, '../datos/expedientes.json'), JSON.stringify(expedientesData, null, 2));
             console.log("Nuevo expediente guardado en expedientes.json");
         }

         res.json(resultadoFinal);

     } catch (error) {
         console.error("Error en el proceso de clasificación:", error);
         // Mejora de Seguridad: No exponer detalles internos del error al cliente
         res.status(500).json({ error: "Ocurrió un error interno en el servidor. Por favor, intente de nuevo." });
     }
 });

 // Función auxiliar para llamar a la API de Gemini
 async function llamarGemini(prompt) {
     const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${API_KEY}`;
     const response = await fetch(url, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
     });

     if (!response.ok) {
         const errorBody = await response.text();
         console.error("Respuesta de error de la API de Gemini:", errorBody);
         throw new Error(`Error en la API de Gemini: ${response.statusText}`);
     }
     const data = await response.json();
     return data.candidates[0].content.parts[0].text.trim();
 }

 // Función robusta para parsear la respuesta de la IA
 function parsearRespuestaIA(respuestaStr) {
     try {
         // Busca el primer '{' y el último '}' para extraer el objeto JSON
         const inicioJson = respuestaStr.indexOf('{');
         const finJson = respuestaStr.lastIndexOf('}');
         if (inicioJson === -1 || finJson === -1) {
             throw new Error("No se encontró un objeto JSON en la respuesta.");
         }
         const jsonLimpio = respuestaStr.substring(inicioJson, finJson + 1);
         return JSON.parse(jsonLimpio);
     } catch (parseError) {
         console.error("Error al parsear la respuesta de la IA:", respuestaStr);
         throw new Error("La IA devolvió una respuesta con formato inválido.");
     }
 }

 // Iniciar el servidor y cargar datos
 app.listen(PORT, () => {
     cargarDatosEnCache();
     console.log(`Servidor backend escuchando en http://localhost:${PORT}`);
 });
