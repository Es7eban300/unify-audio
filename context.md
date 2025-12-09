# PRD – Unificación de Audios para Notebook LM
Producto: Sistema de unificación masiva de audios (.mp3 / .wav)
 
## 1. Introducción / Resumen
El sistema permitirá cargar miles de archivos de audio (aprox. 8.000 por tanda, configurable) en formatos .mp3 o .wav y unificarlos automáticamente en un máximo de 50 archivos finales. El objetivo es cumplir con la restricción de Notebook LM de Google, que solo permite cargar hasta 50 recursos.
 
El usuario podrá seleccionar una carpeta, iniciar el procesamiento desde una UI web, monitorear el progreso, recibir alertas y descargar los audios unificados.
 
## 2. Objetivos
### Objetivo principal
Transformar miles de audios individuales en máximo 50 archivos unificados para cargarlos a Notebook LM.
 
### Objetivos secundarios
- Automatizar la agrupación y concatenación de audios.
- Mantener formato original.
- Crear reportes de fallos.
- Permitir uso por usuarios no técnicos.
- Ejecutar el proceso en segundo plano.
 
## 3. Historias de Usuario
- Como usuario, quiero unificar audios mp3 o WAV para obtener máximo 50 archivos finales.
- Como usuario, quiero descargar los audios unificados para almacenarlos localmente.
- Como usuario, quiero ver un resumen final con audios procesados, fallidos y detalles.
- Como usuario, quiero ver progreso y alertas en tiempo real.
 
## 4. Requerimientos Funcionales
 
### 4.1 Carga
- Selección de carpeta local.
- Límite configurables de audios por tanda.
- Dividir automáticamente si supera el límite.
 
### 4.2 Procesamiento
- Concatenación directa sin silencios.
- Máximo 50 archivos finales por tanda.
- Procesamiento en segundo plano.
- Normalización ligera del volumen.
- Mantiene formato original (.mp3/.wav).
- Archivos corruptos se saltan y se reportan.
 
### 4.3 UI Web
Debe incluir:
- Botón Iniciar
- Barra de progreso
- Alertas
- Estado por archivo fallido
- Resumen final
 
### 4.4 Descarga
- Descargar los archivos unificados.
- Guardado temporal local.
- No eliminar archivos originales.
 
### 4.5 Reporte
Debe incluir:
- Total de audios cargados
- Total procesados
- Total fallidos
- Lista de fallidos con razón
 
### 4.6 Casos extremos
- Archivos corruptos: saltar y reportar.
- Más de 8.000 audios: dividir en tandas.
- Sin límite de tamaño de archivo.
- Formatos no permitidos se descartan y reportan.
 
## 5. No Objetivos
- Editar audio.
- Mejorar calidad de forma avanzada.
- Transcribir.
- Analizar contenido.
- Convertir formatos.
- Integrarse con Notebook LM.
 
## 6. Consideraciones de Diseño
- UI simple para usuarios no técnicos.
- Proceso no debe congelar el navegador.
- Tandas deben visualizarse de forma clara.
 
## 7. Consideraciones Técnicas
- Procesamiento local.
- Background job.
- Contenedores permitidos.
- Uso recomendado de FFmpeg.
 
## 8. Métricas de Éxito
- 100% audios válidos procesados.
- Máximo 50 archivos finales por tanda.
- Proceso estable para 8.000+ audios.
- Reporte claro.
- Archivos aceptados por Notebook LM.
 
## 9. Preguntas Abiertas
- ¿Debe existir límite opcional por tamaño?
- ¿Se requiere historial de procesos?
- ¿Debe existir vista previa?
- ¿Opción para cancelar el proceso?
- ¿Reglas avanzadas de agrupamiento?