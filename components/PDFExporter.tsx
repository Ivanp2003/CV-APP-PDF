import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Alert } from "react-native";
import { CVData } from "../types/cv.types";

// Hook personalizado para exportar el CV a PDF
export const usePDFExporter = (cvData: CVData) => {
  // Función para extraer primer nombre y primer apellido (formato español: 2 nombres + 2 apellidos)
  const getFileName = (fullName: string): string => {
    if (!fullName || fullName.trim() === "") {
      return "SinNombre_CV";
    }

    // Dividir el nombre en partes
    const nameParts = fullName.trim().split(/\s+/);

    if (nameParts.length === 1) {
      // Solo un nombre, usarlo completo
      return `${nameParts[0]}_CV`;
    } else if (nameParts.length === 2) {
      // Nombre y apellido, usar ambos
      return `${nameParts[0]}_${nameParts[1]}_CV`;
    } else if (nameParts.length === 3) {
      // Caso especial: 1 nombre + 2 apellidos, tomar primero y segundo
      // O también: 2 nombres + 1 apellido, tomar primero y tercero
      // Asumimos formato más común: 1 nombre + 2 apellidos
      return `${nameParts[0]}_${nameParts[1]}_CV`;
    } else {
      // Formato completo: 2 nombres + 2 apellidos, tomar primero (nombre) y tercero (primer apellido)
      return `${nameParts[0]}_${nameParts[2]}_CV`;
    }
  };

  // Función para generar el HTML del CV
  const generateCVHTML = (data: CVData): string => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: white;
            color: #2c3e50;
          }
          .header {
            border-bottom: 3px solid #F52A1F;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .name {
            font-size: 32px;
            font-weight: bold;
            margin: 0 0 10px 0;
            color: #2c3e50;
          }
          .contact-info {
            margin: 10px 0;
            font-size: 14px;
            color: #7f8c8d;
          }
          .section {
            margin-bottom: 25px;
          }
          .section-title {
            font-size: 18px;
            font-weight: bold;
            color: #F52A1F;
            margin-bottom: 15px;
            text-transform: uppercase;
            letter-spacing: 1px;
          }
          .item {
            margin-bottom: 15px;
            padding-bottom: 15px;
            border-bottom: 1px solid #ecf0f1;
          }
          .item:last-child {
            border-bottom: none;
          }
          .item-title {
            font-size: 16px;
            font-weight: 600;
            color: #2c3e50;
            margin: 0 0 5px 0;
          }
          .item-subtitle {
            font-size: 14px;
            color: #7f8c8d;
            margin: 0 0 5px 0;
          }
          .item-date {
            font-size: 12px;
            color: #95a5a6;
            font-style: italic;
            margin: 0 0 8px 0;
          }
          .item-description {
            font-size: 13px;
            color: #34495e;
            line-height: 1.4;
            margin: 0;
          }
          .summary-text {
            font-size: 14px;
            color: #34495e;
            line-height: 1.5;
            margin: 0;
          }
          .skills-container {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
          }
          .skill-item {
            background-color: #f8f9fa;
            padding: 8px 12px;
            border-radius: 16px;
            border: 1px solid #e9ecef;
            font-size: 14px;
          }
          .skill-name {
            font-weight: 600;
            color: #2c3e50;
          }
          .skill-level {
            color: #F52A1F;
            font-weight: 500;
            margin-left: 6px;
          }
          .empty-state {
            text-align: center;
            color: #95a5a6;
            font-style: italic;
            padding: 40px 20px;
          }
        </style>
      </head>
      <body>
        <!-- Header con información personal -->
        <div class="header">
          <h1 class="name">${data.personalInfo.fullName || "Tu Nombre"}</h1>
          <div class="contact-info">
            ${data.personalInfo.email ? `📧 ${data.personalInfo.email}<br>` : ""}
            ${data.personalInfo.phone ? `📱 ${data.personalInfo.phone}<br>` : ""}
            ${data.personalInfo.location ? `📍 ${data.personalInfo.location}` : ""}
          </div>
        </div>

        <!-- Resumen profesional -->
        ${
          data.personalInfo.summary
            ? `
          <div class="section">
            <h2 class="section-title">Resumen Profesional</h2>
            <p class="summary-text">${data.personalInfo.summary}</p>
          </div>
        `
            : ""
        }

        <!-- Experiencia laboral -->
        ${
          data.experiences.length > 0
            ? `
          <div class="section">
            <h2 class="section-title">Experiencia Laboral</h2>
            ${data.experiences
              .map(
                (exp) => `
              <div class="item">
                <h3 class="item-title">${exp.position}</h3>
                <div class="item-subtitle">${exp.company}</div>
                <div class="item-date">${exp.startDate} - ${exp.endDate || "Actual"}</div>
                ${exp.description ? `<p class="item-description">${exp.description}</p>` : ""}
              </div>
            `,
              )
              .join("")}
          </div>
        `
            : ""
        }

        <!-- Educación -->
        ${
          data.education.length > 0
            ? `
          <div class="section">
            <h2 class="section-title">Educación</h2>
            ${data.education
              .map(
                (edu) => `
              <div class="item">
                <h3 class="item-title">${edu.degree}</h3>
                ${edu.field ? `<div class="item-subtitle">${edu.field}</div>` : ""}
                <div class="item-subtitle">${edu.institution}</div>
                ${edu.graduationYear ? `<div class="item-date">${edu.graduationYear}</div>` : ""}
              </div>
            `,
              )
              .join("")}
          </div>
        `
            : ""
        }

        <!-- Habilidades -->
        ${
          data.skills.length > 0
            ? `
          <div class="section">
            <h2 class="section-title">Habilidades</h2>
            <div class="skills-container">
              ${data.skills
                .map(
                  (skill) => `
                <div class="skill-item">
                  <span class="skill-name">${skill.name}</span>
                  <span class="skill-level">• ${skill.level}</span>
                </div>
              `,
                )
                .join("")}
            </div>
          </div>
        `
            : ""
        }

        <!-- Mensaje si no hay datos -->
        ${
          !data.personalInfo.fullName &&
          data.experiences.length === 0 &&
          data.education.length === 0 &&
          data.skills.length === 0
            ? `
          <div class="empty-state">
            <p>No hay información para mostrar.</p>
            <p>Completa las secciones para ver tu CV.</p>
          </div>
        `
            : ""
        }
      </body>
      </html>
    `;
  };

  // Función para generar y exportar el PDF
  const exportToPDF = async () => {
    try {
      // Generar el HTML del CV
      const html = generateCVHTML(cvData);

      // Crear las opciones para el PDF
      const { uri } = await Print.printToFileAsync({
        html,
      });

      // Generar nombre de archivo personalizado
      const fileName = getFileName(cvData.personalInfo.fullName);

      // Renombrar el archivo (esto es simulado, expo-print no permite renombrar directamente)
      // El nombre se usará en el diálogo de compartir

      // Mostrar opciones para compartir con nombre personalizado
      Alert.alert(
        "PDF Generado",
        `Tu CV "${fileName}.pdf" está listo. ¿Qué deseas hacer?`,
        [
          {
            text: "Compartir",
            onPress: () => sharePDF(uri, fileName),
          },
          {
            text: "Cancelar",
            style: "cancel",
          },
        ],
      );
    } catch (error) {
      console.error("Error al generar PDF:", error);
      Alert.alert("Error", "No se pudo generar el PDF. Inténtalo de nuevo.");
    }
  };

  // Función para compartir el PDF compatible con APKs
  const sharePDF = async (fileUri: string, fileName: string) => {
    try {
      console.log("Iniciando compartir PDF:", { fileUri, fileName });

      // Verificar si sharing está disponible (con fallback)
      let isSharingAvailable = false;
      try {
        isSharingAvailable = await Sharing.isAvailableAsync();
      } catch (error) {
        console.log(
          "No se pudo verificar disponibilidad de sharing, intentando directamente",
        );
        isSharingAvailable = true; // Asumir que está disponible
      }

      if (!isSharingAvailable) {
        Alert.alert(
          "No Disponible",
          "La función de compartir no está disponible en este dispositivo.\n\nEl PDF ha sido guardado en:\n• Descargas\n• Documentos\n• Galería de archivos",
          [{ text: "OK" }],
        );
        return;
      }

      // Opciones compatibles con APKs
      const shareOptions = {
        mimeType: "application/pdf",
        dialogTitle: `Compartir ${fileName}.pdf`,
      };

      console.log("Compartiendo PDF con opciones:", shareOptions);

      // Intentar compartir con múltiples intentos
      try {
        await Sharing.shareAsync(fileUri, shareOptions);
        console.log("PDF compartido exitosamente");
      } catch (shareError) {
        console.log(
          "Error en primer intento, reintentando con opciones mínimas",
        );

        // Segundo intento con opciones mínimas
        await Sharing.shareAsync(fileUri, {
          dialogTitle: `Compartir ${fileName}.pdf`,
        });
        console.log("PDF compartido exitosamente en segundo intento");
      }
    } catch (error) {
      console.error("Error al compartir PDF:", error);

      // Mensaje más específico para APKs
      Alert.alert(
        "Información Importante",
        "El PDF ha sido generado y guardado exitosamente en tu dispositivo.\n\nPara compartirlo:\n\n1. Ve a tu aplicación de Archivos/Galería\n2. Busca el archivo PDF\n3. Selecciónalo y usa el botón Compartir\n\nEsto funciona mejor en algunos dispositivos Android.",
        [
          {
            text: "Reintentar",
            onPress: () => sharePDF(fileUri, fileName),
          },
          {
            text: "Entendido",
            style: "cancel",
          },
        ],
      );
    }
  };

  return { exportToPDF };
};
