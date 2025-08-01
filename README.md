# Asistente de Catalogación Archivística del CECAN (PoC)

## Descripción del Proyecto
Este es un prototipo (Proof of Concept) de una aplicación web para automatizar la catalogación de documentos (oficios, solicitudes, informes) del Consejo Estatal para la Cultura y las Artes de Nayarit, utilizando el Cuadro General de Clasificación Archivística (CGCA) 2025. El objetivo es agilizar el proceso de identificación de series y subseries archivísticas.

## Requisitos del Sistema
Para ejecutar este proyecto, necesitas tener instalado:
- Node.js (versión 18 o superior)
- npm (se instala junto con Node.js)

## Configuración de la API Key (¡Paso Importante!)
Este proyecto utiliza la API de Gemini para la clasificación. Para que funcione, debes:
1.  Obtener tu propia API Key de Gemini.
2.  Crear un archivo en la raíz del proyecto llamado **`.env`**.
3.  Dentro de ese archivo, escribe la siguiente línea, reemplazando `TU_API_KEY_AQUI` con tu clave personal:
    ```
    GEMINI_API_KEY="TU_API_KEY_AQUI"
    ```
4.  Este archivo **`.env`** está configurado para ser ignorado por Git, por lo que tus credenciales estarán seguras y no se subirán al repositorio público.

## Instalación y Uso
Sigue estos sencillos pasos para iniciar la aplicación:

1.  Clona el repositorio:
    ```bash
    git clone [URL_DE_TU_REPOSITORIO]
    ```
2.  Navega a la carpeta del proyecto:
    ```bash
    cd [NOMBRE_DE_TU_CARPETA]
    ```
3.  Instala las dependencias:
    ```bash
    npm install
    ```
4.  Inicia el servidor backend:
    ```bash
    node clasificar.js
    ```
5.  Abre el archivo `index.html` en tu navegador usando la extensión Live Server de VS Code o similar para ver y usar la interfaz.

## Aviso Normativo
El `cgca.json` y `expedientes.json` utilizados en este prototipo son una representación para fines de demostración. Para el uso oficial dentro del CECAN, siempre se debe consultar la versión más reciente y autorizada del Cuadro General de Clasificación Archivística 2025.

---

### 3. Guía Sencilla para Subir a GitHub

Una vez que tengas todos los archivos listos (incluyendo el nuevo `README.md`), sigue estos pasos en la terminal de tu computadora:

1.  **Inicializar el repositorio local:**
    `git init`

2.  **Preparar los archivos para el commit:**
    `git add .`
    *(Este comando agregará todos los archivos excepto el `.env` gracias a tu `.gitignore`)*

3.  **Confirmar los cambios:**
    `git commit -m "Versión inicial del asistente de catalogación"`

4.  **Conectar tu repositorio local con GitHub:**
    `git remote add origin [Pega aquí la URL de tu repositorio en GitHub]`
    *(Si aún no has creado el repositorio en GitHub, hazlo ahora y copia la URL que te proporciona)*

5.  **Subir los archivos a GitHub:**
    `git push -u origin main`

Con estos pasos, tu repositorio estará subido a GitHub de forma segura y con una documentación clara, respetando tanto las normas técnicas como las de gestión de la información del CECAN.