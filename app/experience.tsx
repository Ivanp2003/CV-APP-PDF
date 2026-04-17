import { useRouter } from "expo-router";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { DatePickerField } from "../components/DatePickerField";
import { InputField } from "../components/InputField";
import { NavigationButton } from "../components/NavigationButton";
import { useCVContext } from "../context/CVContext";
import { Experience } from "../types/cv.types";

// Tipo para el formulario con manejo de fechas
type ExperienceFormData = Omit<Experience, "id"> & {
  startDate?: Date; // Para el DatePicker
  endDate?: Date; // Para el DatePicker
};

export default function ExperienceScreen() {
  const router = useRouter();
  const { cvData, addExperience, deleteExperience } = useCVContext();

  // Configuración de React Hook Forms con validación en tiempo real
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    setValue,
    watch,
  } = useForm<ExperienceFormData>({
    mode: "onChange", // Validación en tiempo real mientras el usuario escribe
    defaultValues: {
      company: "",
      position: "",
      startDate: undefined,
      endDate: undefined,
      description: "",
    },
  });

  // Validación personalizada para fechas
  const validateDateRange = (endDate?: Date) => {
    const startDate = watch("startDate");
    if (!startDate || !endDate) return true; // Si no hay fechas, es válido
    return (
      endDate >= startDate ||
      "La fecha de fin no puede ser anterior a la fecha de inicio"
    );
  };

  // CAMBIO: Validación para que campos de texto no contengan números
  const validateNoNumbers = (text: string) => {
    const hasNumbers = /\d/.test(text);
    return !hasNumbers || "Este campo no debe contener números";
  };

  // CAMBIO: Validación para empresa (permite números pero valida formato)
  const validateCompany = (company: string) => {
    // Permitimos números (ej: "Apple Inc.", "Microsoft 2023") pero validamos que tenga letras
    const hasLetters = /[a-zA-Z]/.test(company);
    return hasLetters || "La empresa debe contener al menos una letra";
  };

  // CAMBIO: Manejador para agregar experiencia con conversión de fechas
  const handleAdd = (data: ExperienceFormData) => {
    const newExperience: Experience = {
      id: Date.now().toString(),
      company: data.company,
      position: data.position,
      startDate: data.startDate
        ? data.startDate.toLocaleDateString("es-ES", {
            year: "numeric",
            month: "long",
          })
        : "",
      endDate: data.endDate
        ? data.endDate.toLocaleDateString("es-ES", {
            year: "numeric",
            month: "long",
          })
        : "",
      description: data.description,
    };

    addExperience(newExperience);

    // Limpiar formulario
    reset({
      company: "",
      position: "",
      startDate: undefined,
      endDate: undefined,
      description: "",
    });

    Alert.alert("Éxito", "Experiencia agregada correctamente");
  };

  const handleDelete = (id: string) => {
    Alert.alert("Confirmar", "¿Estás seguro de eliminar esta experiencia?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => deleteExperience(id),
      },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Agregar Nueva Experiencia</Text>

        {/* CAMBIO: Campo de empresa con validación en tiempo real */}
        <Controller
          control={control}
          name="company"
          rules={{
            required: "La empresa es obligatoria",
            minLength: {
              value: 2,
              message: "La empresa debe tener al menos 2 caracteres",
            },
            validate: validateCompany, // CAMBIO: Validación para formato de empresa
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Empresa *"
              placeholder="Nombre de la empresa"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.company?.message}
              showError={!!errors.company}
            />
          )}
        />

        {/* CAMBIO: Campo de cargo con validación en tiempo real */}
        <Controller
          control={control}
          name="position"
          rules={{
            required: "El cargo es obligatorio",
            minLength: {
              value: 2,
              message: "El cargo debe tener al menos 2 caracteres",
            },
            validate: validateNoNumbers, // CAMBIO: Validación para evitar números
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Cargo *"
              placeholder="Tu posición"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.position?.message}
              showError={!!errors.position}
            />
          )}
        />

        {/* CAMBIO: Campo de fecha de inicio con DatePicker */}
        <Controller
          control={control}
          name="startDate"
          rules={{
            required: "La fecha de inicio es obligatoria",
          }}
          render={({ field: { onChange, value } }) => (
            <DatePickerField
              label="Fecha de Inicio *"
              value={value}
              onChange={onChange}
              error={errors.startDate?.message}
              showError={!!errors.startDate}
              placeholder="Seleccionar fecha de inicio"
              mode="date"
            />
          )}
        />

        {/* CAMBIO: Campo de fecha de fin con DatePicker */}
        <Controller
          control={control}
          name="endDate"
          rules={{
            validate: validateDateRange,
          }}
          render={({ field: { onChange, value } }) => (
            <DatePickerField
              label="Fecha de Fin"
              value={value}
              onChange={onChange}
              error={errors.endDate?.message}
              showError={!!errors.endDate}
              placeholder="Seleccionar fecha de fin (opcional)"
              mode="date"
            />
          )}
        />

        {/* CAMBIO: Campo de descripción con validación en tiempo real */}
        <Controller
          control={control}
          name="description"
          rules={{
            maxLength: {
              value: 500,
              message: "La descripción no puede exceder 500 caracteres",
            },
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Descripción"
              placeholder="Describe tus responsabilidades y logros..."
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              multiline
              numberOfLines={4}
              style={{ height: 100, textAlignVertical: "top" }}
              error={errors.description?.message}
              showError={!!errors.description}
            />
          )}
        />

        {/* CAMBIO: Botón de agregar deshabilitado si el formulario no es válido */}
        <NavigationButton
          title="Agregar Experiencia"
          onPress={handleSubmit(handleAdd)}
          disabled={!isValid}
        />

        {cvData.experiences.length > 0 && (
          <>
            <Text style={styles.listTitle}>Experiencias Agregadas</Text>
            {cvData.experiences.map((exp) => (
              <View key={exp.id} style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>{exp.position}</Text>
                  <Text style={styles.cardSubtitle}>{exp.company}</Text>
                  <Text style={styles.cardDate}>
                    {exp.startDate} - {exp.endDate || "Actual"}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(exp.id)}
                >
                  <Text style={styles.deleteButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}

        <NavigationButton
          title="Volver"
          onPress={() => router.back()}
          variant="secondary"
          style={{ marginTop: 16 }}
        />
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
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: 16,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#2c3e50",
    marginTop: 24,
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2c3e50",
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: "#7f8c8d",
    marginBottom: 4,
  },
  cardDate: {
    fontSize: 12,
    color: "#95a5a6",
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#e74c3c",
    justifyContent: "center",
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
