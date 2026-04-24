import { useRouter } from "expo-router";
import React from "react";
import { useForm } from "@tanstack/react-form";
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
import { Education } from "../types/cv.types";

// Tipo para el formulario
type EducationFormData = Omit<Education, "id">;

export default function EducationScreen() {
  const router = useRouter();
  const { cvData, addEducation, deleteEducation } = useCVContext();

  // Implementación con TanStack Forms
  const form = useForm({
    defaultValues: {
      institution: "",
      degree: "",
      field: "",
      graduationYear: "",
    } as EducationFormData,
    onSubmit: async ({ value }: { value: EducationFormData }) => {
      const newEducation: Education = {
        id: Date.now().toString(),
        institution: value.institution,
        degree: value.degree,
        field: value.field,
        graduationYear: value.graduationYear,
      };

      addEducation(newEducation);
      Alert.alert("Éxito", "Educación agregada correctamente");
      form.reset();
    },
  });

  // Validación personalizada para año de graduación
  const validateGraduationYear = (value: string) => {
    if (!value) return undefined; // El año es opcional
    const currentYear = new Date().getFullYear();
    const year = parseInt(value);
    
    if (isNaN(year)) return "El año debe ser un número válido";
    if (year < 1950) return "El año debe ser posterior a 1950";
    if (year > currentYear + 5) return "El año no puede ser tan futuro";
    return undefined;
  };

  const handleDeleteEducation = (id: string) => {
    Alert.alert(
      "Confirmar",
      "¿Estás seguro de que deseas eliminar esta educación?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => deleteEducation(id),
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Agregar Educación</Text>

        {/* Campo de institución con validación */}
        <form.Field
          name="institution"
          validators={{
            onChange: ({ value }) => 
              !value ? "La institución es obligatoria" 
              : value.length < 2 ? "La institución debe tener al menos 2 caracteres"
              : undefined,
          }}
        >
          {(field) => (
            <InputField
              label="Institución Educativa *"
              placeholder="Ej: Universidad Central"
              value={field.state.value}
              onChangeText={(text) => field.handleChange(text)}
              onBlur={() => field.handleBlur()}
              error={field.state.meta.errors[0]}
              showError={!!field.state.meta.errors.length}
            />
          )}
        </form.Field>

        {/* Campo de grado/título con validación */}
        <form.Field
          name="degree"
          validators={{
            onChange: ({ value }) => 
              !value ? "El grado es obligatorio" 
              : value.length < 2 ? "El grado debe tener al menos 2 caracteres"
              : undefined,
          }}
        >
          {(field) => (
            <InputField
              label="Grado/Título *"
              placeholder="Ej: Ingeniería en Sistemas"
              value={field.state.value}
              onChangeText={(text) => field.handleChange(text)}
              onBlur={() => field.handleBlur()}
              error={field.state.meta.errors[0]}
              showError={!!field.state.meta.errors.length}
            />
          )}
        </form.Field>

        {/* Campo de campo de estudio */}
        <form.Field
          name="field"
          validators={{
            onChange: ({ value }) => 
              value && value.length < 2 ? "El campo debe tener al menos 2 caracteres"
              : undefined,
          }}
        >
          {(field) => (
            <InputField
              label="Campo de Estudio"
              placeholder="Ej: Ciencias de la Computación"
              value={field.state.value}
              onChangeText={(text) => field.handleChange(text)}
              onBlur={() => field.handleBlur()}
              error={field.state.meta.errors[0]}
              showError={!!field.state.meta.errors.length}
            />
          )}
        </form.Field>

        {/* Campo de año de graduación con validación */}
        <form.Field
          name="graduationYear"
          validators={{
            onChange: ({ value }) => validateGraduationYear(value),
            onChangeAsync: async ({ value }) => {
              if (!value) return undefined;
              await new Promise((resolve) => setTimeout(resolve, 300));
              return validateGraduationYear(value);
            }
          }}
        >
          {(field) => (
            <InputField
              label="Año de Graduación"
              placeholder="Ej: 2023"
              value={field.state.value}
              onChangeText={(text) => field.handleChange(text)}
              onBlur={() => field.handleBlur()}
              keyboardType="numeric"
              maxLength={4}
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
              title={isSubmitting ? "Guardando..." : "Agregar Educación"}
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

        {/* Lista de educación existente */}
        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>
            Educación Agregada ({cvData.education.length})
          </Text>

          {cvData.education.length === 0 ? (
            <Text style={styles.emptyText}>
              No hay educación agregada aún
            </Text>
          ) : (
            cvData.education.map((edu) => (
              <View key={edu.id} style={styles.educationItem}>
                <View style={styles.educationInfo}>
                  <Text style={styles.degree}>{edu.degree}</Text>
                  <Text style={styles.institution}>{edu.institution}</Text>
                  {edu.field && (
                    <Text style={styles.field}>{edu.field}</Text>
                  )}
                  {edu.graduationYear && (
                    <Text style={styles.year}>
                      Graduado: {edu.graduationYear}
                    </Text>
                  )}
                </View>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteEducation(edu.id)}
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
  educationItem: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  educationInfo: {
    flex: 1,
  },
  degree: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2c3e50",
    marginBottom: 4,
  },
  institution: {
    fontSize: 14,
    color: "#7f8c8d",
    marginBottom: 4,
  },
  field: {
    fontSize: 13,
    color: "#34495e",
    marginBottom: 4,
    fontStyle: "italic",
  },
  year: {
    fontSize: 12,
    color: "#95a5a6",
    fontWeight: "500",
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
});
