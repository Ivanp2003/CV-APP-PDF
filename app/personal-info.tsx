import { useForm } from "@tanstack/react-form";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { InputField } from "../components/InputField";
import { NavigationButton } from "../components/NavigationButton";
import { useCVContext } from "../context/CVContext";
import { PersonalInfo } from "../types/cv.types";

export default function PersonalInfoScreen() {
  const router = useRouter();
  const { cvData, updatePersonalInfo } = useCVContext();

  // Implementación con TanStack Forms - sintaxis simplificada
  const form = useForm({
    defaultValues: cvData.personalInfo,
    onSubmit: async ({ value }: { value: PersonalInfo }) => {
      updatePersonalInfo(value);
      Alert.alert("Éxito", "Información guardada correctamente", [
        { text: "Ok", onPress: () => router.back() },
      ]);
    },
  });

  // No necesitamos useEffect para sincronizar, TanStack Forms maneja los defaultValues automáticamente

  // Funciones de validación con TanStack Forms
  const validateEmail = (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value)
      ? undefined
      : "El formato del email no es válido";
  };

  const validatePhone = (value: string) => {
    if (!value) return undefined; // El teléfono es opcional
    // Validación para exactamente 10 dígitos (solo números)
    const phoneRegex = /^\d{10}$/;
    return phoneRegex.test(value)
      ? undefined
      : "El teléfono debe tener exactamente 10 dígitos";
  };

  const validateNoNumbers = (value: string) => {
    const hasNumbers = /\d/.test(value);
    return !hasNumbers ? undefined : "Este campo no debe contener números";
  };

  const validateLocation = (value: string) => {
    if (!value) return undefined; // La ubicación es opcional
    // Permitimos números en ubicación pero validamos que tenga letras
    const hasLetters = /[a-zA-Z]/.test(value);
    return hasLetters
      ? undefined
      : "La ubicación debe contener al menos una letra";
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Campo de nombre con validación en tiempo real */}
        <form.Field
          name="fullName"
          validators={{
            onChange: ({ value }) =>
              !value
                ? "El nombre completo es obligatorio"
                : value.length < 3
                  ? "El nombre debe tener al menos 3 caracteres"
                  : validateNoNumbers(value),
            onChangeAsync: async ({ value }) => {
              if (!value || value.length < 3) return undefined;
              await new Promise((resolve) => setTimeout(resolve, 300)); // Simular validación async
              return validateNoNumbers(value);
            },
          }}
        >
          {(field) => (
            <InputField
              label="Nombre Completo *"
              placeholder="Andres Panchi"
              value={field.state.value}
              onChangeText={(text) => field.handleChange(text)}
              onBlur={() => field.handleBlur()}
              error={field.state.meta.errors[0]}
              showError={!!field.state.meta.errors.length}
            />
          )}
        </form.Field>

        {/* Campo de email con validación en tiempo real */}
        <form.Field
          name="email"
          validators={{
            onChange: ({ value }) =>
              !value ? "El email es obligatorio" : validateEmail(value),
            onChangeAsync: async ({ value }) => {
              if (!value) return undefined;
              await new Promise((resolve) => setTimeout(resolve, 300));
              return validateEmail(value);
            },
          }}
        >
          {(field) => (
            <InputField
              label="Email *"
              placeholder="andres@email.com"
              value={field.state.value}
              onChangeText={(text) => field.handleChange(text)}
              onBlur={() => field.handleBlur()}
              keyboardType="email-address"
              autoCapitalize="none"
              error={field.state.meta.errors[0]}
              showError={!!field.state.meta.errors.length}
            />
          )}
        </form.Field>

        {/* Campo de teléfono con validación en tiempo real */}
        <form.Field
          name="phone"
          validators={{
            onChange: ({ value }) => validatePhone(value),
            onChangeAsync: async ({ value }) => {
              if (!value) return undefined;
              await new Promise((resolve) => setTimeout(resolve, 300));
              return validatePhone(value);
            },
          }}
        >
          {(field) => (
            <InputField
              label="Teléfono"
              placeholder="+593 987654321"
              value={field.state.value}
              onChangeText={(text) => field.handleChange(text)}
              onBlur={() => field.handleBlur()}
              keyboardType="phone-pad"
              error={field.state.meta.errors[0]}
              showError={!!field.state.meta.errors.length}
            />
          )}
        </form.Field>

        {/* Campo de ubicación con validación en tiempo real */}
        <form.Field
          name="location"
          validators={{
            onChange: ({ value }) =>
              value && value.length < 3
                ? "La ubicación debe tener al menos 3 caracteres"
                : validateLocation(value),
            onChangeAsync: async ({ value }) => {
              if (!value || value.length < 3) return undefined;
              await new Promise((resolve) => setTimeout(resolve, 300));
              return validateLocation(value);
            },
          }}
        >
          {(field) => (
            <InputField
              label="Ubicación"
              placeholder="Quito, Ecuador"
              value={field.state.value}
              onChangeText={(text) => field.handleChange(text)}
              onBlur={() => field.handleBlur()}
              error={field.state.meta.errors[0]}
              showError={!!field.state.meta.errors.length}
            />
          )}
        </form.Field>

        {/* Campo de resumen con validación en tiempo real */}
        <form.Field
          name="summary"
          validators={{
            onChange: ({ value }) =>
              value && value.length > 500
                ? "El resumen no puede exceder 500 caracteres"
                : undefined,
            onChangeAsync: async ({ value }) => {
              if (!value || value.length <= 500) return undefined;
              await new Promise((resolve) => setTimeout(resolve, 300));
              return value.length > 500
                ? "El resumen no puede exceder 500 caracteres"
                : undefined;
            },
          }}
        >
          {(field) => (
            <InputField
              label="Resumen Profesional"
              placeholder="Describe brevemente tu perfil profesional..."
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

        {/* Botón de guardar deshabilitado si el formulario no es válido */}
        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
        >
          {([canSubmit, isSubmitting]) => (
            <NavigationButton
              title={isSubmitting ? "Guardando..." : "Guardar información"}
              onPress={() => form.handleSubmit()}
              disabled={!canSubmit || isSubmitting}
            />
          )}
        </form.Subscribe>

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
