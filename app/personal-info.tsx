import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { InputField } from "../components/InputField";
import { NavigationButton } from "../components/NavigationButton";
import { useCVContext } from "../context/CVContext";
import { PersonalInfo } from "../types/cv.types";

export default function PersonalInfoScreen() {
  const router = useRouter();
  const { cvData, updatePersonalInfo } = useCVContext();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    setValue,
    reset,
    watch,
  } = useForm<PersonalInfo>({
    mode: "onChange", // Validación en tiempo real mientras el usuario escribe
    defaultValues: cvData.personalInfo,
  });

  useEffect(() => {
    reset(cvData.personalInfo);
  }, [cvData.personalInfo, reset]);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email) || "El formato del email no es válido";
  };

  const validatePhone = (phone: string) => {
    if (!phone) return true; // El teléfono es opcional
    // CAMBIO: Validación para exactamente 10 dígitos (solo números)
    const phoneRegex = /^\d{10}$/;
    return (
      phoneRegex.test(phone) || "El teléfono debe tener exactamente 10 dígitos"
    );
  };

  // CAMBIO: Validación para que el nombre no contenga números
  const validateNoNumbers = (text: string) => {
    const hasNumbers = /\d/.test(text);
    return !hasNumbers || "Este campo no debe contener números";
  };

  // CAMBIO: Validación para ubicación (permite números pero valida formato)
  const validateLocation = (location: string) => {
    if (!location) return true; // La ubicación es opcional
    // Permitimos números en ubicación (ej: "Quito 170") pero validamos que tenga letras
    const hasLetters = /[a-zA-Z]/.test(location);
    return hasLetters || "La ubicación debe contener al menos una letra";
  };

  const handleSave = (data: PersonalInfo) => {
    updatePersonalInfo(data);
    Alert.alert("Éxito", "Información guardada correctamente", [
      { text: "Ok", onPress: () => router.back() },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* CAMBIO: Campo de nombre con validación en tiempo real */}
        <Controller
          control={control}
          name="fullName"
          rules={{
            required: "El nombre completo es obligatorio",
            minLength: {
              value: 3,
              message: "El nombre debe tener al menos 3 caracteres",
            },
            validate: validateNoNumbers, // CAMBIO: Validación para evitar números
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Nombre Completo *"
              placeholder="Andres Panchi"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.fullName?.message}
              showError={!!errors.fullName}
            />
          )}
        />

        {/* CAMBIO: Campo de email con validación en tiempo real */}
        <Controller
          control={control}
          name="email"
          rules={{
            required: "El email es obligatorio",
            validate: validateEmail,
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Email *"
              placeholder="andres@email.com"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email?.message}
              showError={!!errors.email}
            />
          )}
        />

        {/* CAMBIO: Campo de teléfono con validación en tiempo real */}
        <Controller
          control={control}
          name="phone"
          rules={{
            validate: validatePhone,
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Teléfono"
              placeholder="+593 987654321"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              keyboardType="phone-pad"
              error={errors.phone?.message}
              showError={!!errors.phone}
            />
          )}
        />

        {/* CAMBIO: Campo de ubicación con validación en tiempo real */}
        <Controller
          control={control}
          name="location"
          rules={{
            minLength: {
              value: 3,
              message: "La ubicación debe tener al menos 3 caracteres",
            },
            validate: validateLocation, // CAMBIO: Validación para formato de ubicación
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Ubicación"
              placeholder="Quito, Ecuador"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.location?.message}
              showError={!!errors.location}
            />
          )}
        />

        {/* CAMBIO: Campo de resumen con validación en tiempo real */}
        <Controller
          control={control}
          name="summary"
          rules={{
            maxLength: {
              value: 500,
              message: "El resumen no puede exceder 500 caracteres",
            },
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Resumen Profesional"
              placeholder="Describe brevemente tu perfil profesional..."
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              multiline
              numberOfLines={4}
              style={{ height: 100, textAlignVertical: "top" }}
              error={errors.summary?.message}
              showError={!!errors.summary}
            />
          )}
        />

        {/* CAMBIO: Botón de guardar deshabilitado si el formulario no es válido */}
        <NavigationButton
          title="Guardar informacion"
          onPress={handleSubmit(handleSave)}
          disabled={!isValid}
        />

        <NavigationButton
          title="Cancelar"
          onPress={() => router.back()}
          variant="secondary"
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
});
