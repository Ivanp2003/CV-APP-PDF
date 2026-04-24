import { useForm } from "@tanstack/react-form";
import { useRouter } from "expo-router";
import React from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { InputField } from "../components/InputField";
import { NavigationButton } from "../components/NavigationButton";
import { useCVContext } from "../context/CVContext";
import { Experience } from "../types/cv.types";

// Tipo para el formulario con fechas como strings (para ingreso por teclado)
type ExperienceFormData = {
  company: string;
  position: string;
  startDate: string; // Formato YYYY-MM-DD
  endDate: string; // Formato YYYY-MM-DD
  description: string;
};

export default function ExperienceScreen() {
  const router = useRouter();
  const { cvData, addExperience, deleteExperience } = useCVContext();

  // Implementación con TanStack Forms
  const form = useForm({
    defaultValues: {
      company: "",
      position: "",
      startDate: "",
      endDate: "",
      description: "",
    },
    onSubmit: async ({ value }: { value: ExperienceFormData }) => {
      const newExperience: Experience = {
        id: Date.now().toString(),
        company: value.company,
        position: value.position,
        startDate: value.startDate,
        endDate: value.endDate,
        description: value.description,
      };

      addExperience(newExperience);
      Alert.alert("Éxito", "Experiencia agregada correctamente");
      form.reset();
    },
  });

  const handleDeleteExperience = (id: string) => {
    Alert.alert(
      "Confirmar",
      "¿Estás seguro de que deseas eliminar esta experiencia?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => deleteExperience(id),
        },
      ],
    );
  };

  // Validación personalizada para fechas en formato YYYY-MM-DD
  const validateDateFormat = (value: string) => {
    if (!value) return undefined; // Las fechas son opcionales

    // Verificar formato YYYY-MM-DD
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(value)) {
      return "El formato debe ser YYYY-MM-DD (ej: 2023-12-31)";
    }

    // Verificar que sea una fecha válida
    const date = new Date(value);
    const [year, month, day] = value.split("-").map(Number);

    if (isNaN(date.getTime())) {
      return "La fecha no es válida";
    }

    // Verificar rangos lógicos
    if (year < 1950) return "El año debe ser 1950 o posterior";
    if (year > new Date().getFullYear() + 5)
      return "El año no puede ser tan futuro";
    if (month < 1 || month > 12) return "El mes debe estar entre 01 y 12";
    if (day < 1 || day > 31) return "El día debe estar entre 01 y 31";

    return undefined;
  };

  const validateDateRange = (startDate: string, endDate: string) => {
    if (!startDate || !endDate) return undefined; // Si no hay fechas, es válido

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return undefined; // Dejamos que la validación individual maneje los formatos
    }

    return end >= start
      ? undefined
      : "La fecha de fin debe ser posterior o igual a la fecha de inicio";
  };

  // Función para formatear fecha automáticamente mientras el usuario escribe
  const formatDateInput = (text: string): string => {
    // Eliminar caracteres no numéricos
    const numbers = text.replace(/\D/g, "");

    // Formatear como YYYY-MM-DD
    if (numbers.length <= 4) {
      return numbers;
    } else if (numbers.length <= 6) {
      return `${numbers.slice(0, 4)}-${numbers.slice(4)}`;
    } else {
      return `${numbers.slice(0, 4)}-${numbers.slice(4, 6)}-${numbers.slice(6, 8)}`;
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Agregar Experiencia Laboral</Text>

        {/* Campo de empresa con validación */}
        <form.Field
          name="company"
          validators={{
            onChange: ({ value }) =>
              !value
                ? "La empresa es obligatoria"
                : value.length < 2
                  ? "La empresa debe tener al menos 2 caracteres"
                  : undefined,
          }}
        >
          {(field) => (
            <InputField
              label="Empresa *"
              placeholder="Nombre de la empresa"
              value={field.state.value}
              onChangeText={(text) => field.handleChange(text)}
              onBlur={() => field.handleBlur()}
              error={field.state.meta.errors[0]}
              showError={!!field.state.meta.errors.length}
            />
          )}
        </form.Field>

        {/* Campo de posición con validación */}
        <form.Field
          name="position"
          validators={{
            onChange: ({ value }) =>
              !value
                ? "El puesto es obligatorio"
                : value.length < 2
                  ? "El puesto debe tener al menos 2 caracteres"
                  : undefined,
          }}
        >
          {(field) => (
            <InputField
              label="Puesto *"
              placeholder="Ej: Desarrollador Senior"
              value={field.state.value}
              onChangeText={(text) => field.handleChange(text)}
              onBlur={() => field.handleBlur()}
              error={field.state.meta.errors[0]}
              showError={!!field.state.meta.errors.length}
            />
          )}
        </form.Field>

        {/* Campo de fecha de inicio */}
        <form.Field
          name="startDate"
          validators={{
            onChange: ({ value }) => validateDateFormat(value),
          }}
        >
          {(field) => (
            <InputField
              label="Fecha de inicio"
              placeholder="YYYY-MM-DD"
              value={field.state.value}
              onChangeText={(text) => field.handleChange(formatDateInput(text))}
              onBlur={() => field.handleBlur()}
              keyboardType="numeric"
              maxLength={10}
              error={field.state.meta.errors[0]}
              showError={!!field.state.meta.errors.length}
            />
          )}
        </form.Field>

        {/* Campo de fecha de fin */}
        <form.Field
          name="endDate"
          validators={{
            onChange: ({ value }) => {
              const startDate = form.getFieldValue("startDate");
              return (
                validateDateFormat(value) || validateDateRange(startDate, value)
              );
            },
          }}
        >
          {(field) => (
            <InputField
              label="Fecha de fin"
              placeholder="YYYY-MM-DD"
              value={field.state.value}
              onChangeText={(text) => field.handleChange(formatDateInput(text))}
              onBlur={() => field.handleBlur()}
              keyboardType="numeric"
              maxLength={10}
              error={field.state.meta.errors[0]}
              showError={!!field.state.meta.errors.length}
            />
          )}
        </form.Field>

        {/* Campo de descripción con validación */}
        <form.Field
          name="description"
          validators={{
            onChange: ({ value }) =>
              value && value.length > 1000
                ? "La descripción no puede exceder 1000 caracteres"
                : undefined,
          }}
        >
          {(field) => (
            <InputField
              label="Descripción"
              placeholder="Describe tus responsabilidades y logros..."
              value={field.state.value}
              onChangeText={(text) => field.handleChange(text)}
              onBlur={() => field.handleBlur()}
              multiline
              numberOfLines={4}
              style={{ height: 100, textAlignVertical: "top" }}
              error={field.state.meta.errors[0]}
              showError={!!field.state.meta.errors.length}
            />
          )}
        </form.Field>

        {/* Botón de guardar con validación del formulario */}
        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
        >
          {([canSubmit, isSubmitting]) => (
            <NavigationButton
              title={isSubmitting ? "Guardando..." : "Agregar Experiencia"}
              onPress={() => form.handleSubmit()}
              disabled={!canSubmit || isSubmitting}
            />
          )}
        </form.Subscribe>

        <NavigationButton
          title="Volver"
          onPress={() => router.back()}
          variant="secondary"
        />

        {/* Lista de experiencias existentes */}
        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>
            Experiencias Agregadas ({cvData.experiences.length})
          </Text>

          {cvData.experiences.length === 0 ? (
            <Text style={styles.emptyText}>
              No hay experiencias agregadas aún
            </Text>
          ) : (
            cvData.experiences.map((exp) => (
              <View key={exp.id} style={styles.experienceItem}>
                <View style={styles.experienceInfo}>
                  <Text style={styles.position}>{exp.position}</Text>
                  <Text style={styles.company}>{exp.company}</Text>
                  <Text style={styles.date}>
                    {exp.startDate} - {exp.endDate || "Actual"}
                  </Text>
                  {exp.description && (
                    <Text style={styles.description}>{exp.description}</Text>
                  )}
                </View>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteExperience(exp.id)}
                >
                  <Text style={styles.deleteButtonText}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#2c3e50",
    textAlign: "center",
  },
  listSection: {
    marginTop: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#2c3e50",
    marginBottom: 16,
  },
  emptyText: {
    textAlign: "center",
    color: "#666",
    fontStyle: "italic",
    padding: 20,
  },
  experienceItem: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  experienceInfo: {
    flex: 1,
  },
  position: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2c3e50",
    marginBottom: 4,
  },
  company: {
    fontSize: 14,
    color: "#7f8c8d",
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    color: "#95a5a6",
    fontStyle: "italic",
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: "#34495e",
    lineHeight: 1.4,
  },
  deleteButton: {
    backgroundColor: "#dc3545",
    padding: 8,
    borderRadius: 6,
    marginLeft: 12,
  },
  deleteButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  disabledSection: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  disabledText: {
    textAlign: "center",
    color: "#666",
    fontStyle: "italic",
    fontSize: 14,
  },
});
