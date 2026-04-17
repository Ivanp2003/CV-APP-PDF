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
import { DatePickerField } from "../components/DatePickerField"; // CAMBIO: Importamos DatePicker
import { InputField } from "../components/InputField";
import { NavigationButton } from "../components/NavigationButton";
import { useCVContext } from "../context/CVContext";
import { Education } from "../types/cv.types";

// CAMBIO: Tipo para el formulario con manejo de fechas
type EducationFormData = Omit<Education, "id"> & {
  graduationDate?: Date; // Para el DatePicker
};

export default function EducationScreen() {
  const router = useRouter();
  const { cvData, addEducation, deleteEducation } = useCVContext();

  // CAMBIO: Configuración de React Hook Forms con validación en tiempo real
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    setValue,
    watch,
  } = useForm<EducationFormData>({
    mode: "onChange", // Validación en tiempo real mientras el usuario escribe
    defaultValues: {
      institution: "",
      degree: "",
      field: "",
      graduationYear: "",
    },
  });

  // CAMBIO: Validación para que campos de texto no contengan números
  const validateNoNumbers = (text: string) => {
    const hasNumbers = /\d/.test(text);
    return !hasNumbers || "Este campo no debe contener números";
  };

  // CAMBIO: Validación para área de estudio (permite números pero valida formato)
  const validateFieldOfStudy = (field: string) => {
    if (!field) return true; // El área de estudio es opcional
    // Permitimos números (ej: "Ingeniería 2020") pero validamos que tenga letras
    const hasLetters = /[a-zA-Z]/.test(field);
    return hasLetters || "El área de estudio debe contener al menos una letra";
  };

  // CAMBIO: Manejador para agregar educación con conversión de fecha
  const handleAdd = (data: EducationFormData) => {
    if (!data.institution || !data.degree) {
      Alert.alert("Error", "Por favor completa al menos institución y título");
      return;
    }

    const newEducation: Education = {
      id: Date.now().toString(),
      institution: data.institution,
      degree: data.degree,
      field: data.field,
      graduationYear: data.graduationDate
        ? data.graduationDate.getFullYear().toString()
        : data.graduationYear,
    };

    addEducation(newEducation);

    // Limpiar formulario
    reset({
      institution: "",
      degree: "",
      field: "",
      graduationYear: "",
      graduationDate: undefined,
    });

    Alert.alert("Éxito", "Educación agregada correctamente");
  };

  const handleDelete = (id: string) => {
    Alert.alert("Confirmar", "¿Estás seguro de eliminar esta educación?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => deleteEducation(id),
      },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Agregar Nueva Educación</Text>

        {/* CAMBIO: Campo de institución con validación en tiempo real */}
        <Controller
          control={control}
          name="institution"
          rules={{
            required: "La institución es obligatoria",
            minLength: {
              value: 3,
              message: "La institución debe tener al menos 3 caracteres",
            },
            validate: validateNoNumbers, // CAMBIO: Validación para evitar números
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Institución *"
              placeholder="Nombre de la universidad/institución"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.institution?.message}
              showError={!!errors.institution}
            />
          )}
        />

        {/* CAMBIO: Campo de título con validación en tiempo real */}
        <Controller
          control={control}
          name="degree"
          rules={{
            required: "El título/grado es obligatorio",
            minLength: {
              value: 2,
              message: "El título debe tener al menos 2 caracteres",
            },
            validate: validateNoNumbers, // CAMBIO: Validación para evitar números
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Título/Grado *"
              placeholder="Ej: Licenciatura, Maestría"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.degree?.message}
              showError={!!errors.degree}
            />
          )}
        />

        {/* CAMBIO: Campo de área de estudio con validación en tiempo real */}
        <Controller
          control={control}
          name="field"
          rules={{
            minLength: {
              value: 3,
              message: "El área de estudio debe tener al menos 3 caracteres",
            },
            validate: validateFieldOfStudy, // CAMBIO: Validación para formato de área de estudio
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Área de Estudio"
              placeholder="Ej: Ingeniería en Sistemas"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.field?.message}
              showError={!!errors.field}
            />
          )}
        />

        {/* CAMBIO: Campo de año de graduación con DatePicker */}
        <Controller
          control={control}
          name="graduationDate"
          rules={{
            required: "El año de graduación es obligatorio",
          }}
          render={({ field: { onChange, value } }) => (
            <DatePickerField
              label="Año de Graduación *"
              value={value}
              onChange={onChange}
              error={errors.graduationDate?.message}
              showError={!!errors.graduationDate}
              placeholder="Seleccionar año"
              testID="year-picker"
              mode="date"
            />
          )}
        />

        {/* CAMBIO: Botón de agregar deshabilitado si el formulario no es válido */}
        <NavigationButton
          title="Agregar Educación"
          onPress={handleSubmit(handleAdd)}
          disabled={!isValid}
        />

        {cvData.education.length > 0 && (
          <>
            <Text style={styles.listTitle}>Educación Agregada</Text>
            {cvData.education.map((edu) => (
              <View key={edu.id} style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>{edu.degree}</Text>
                  <Text style={styles.cardSubtitle}>{edu.field}</Text>
                  <Text style={styles.cardInstitution}>{edu.institution}</Text>
                  <Text style={styles.cardDate}>{edu.graduationYear}</Text>
                </View>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(edu.id)}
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
  cardInstitution: {
    fontSize: 14,
    color: "#95a5a6",
    marginBottom: 2,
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
