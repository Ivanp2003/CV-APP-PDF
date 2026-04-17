import React from "react";
import { StyleSheet, Text, TouchableOpacity, ViewStyle } from "react-native";

interface NavigatoinButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  style?: ViewStyle;
  // CAMBIO: Agregamos soporte para deshabilitar el botón
  disabled?: boolean;
}

export const NavigationButton = ({
  title,
  onPress,
  variant = "primary",
  style,
  disabled = false, // CAMBIO: Valor por defecto para disabled
}: NavigatoinButtonProps) => {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        styles[variant],
        disabled && styles.disabled, // CAMBIO: Aplicar estilo deshabilitado
        style,
      ]}
      onPress={disabled ? undefined : onPress} // CAMBIO: Deshabilitar onPress si está disabled
      activeOpacity={disabled ? 1 : 0.8} // CAMBIO: Sin efecto de opacidad si está deshabilitado
      disabled={disabled} // CAMBIO: Propiedad disabled nativa
    >
      <Text
        style={[
          styles.text,
          variant === "secondary" && styles.textSecondary,
          disabled && styles.textDisabled, // CAMBIO: Estilo de texto deshabilitado
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
};
const styles = StyleSheet.create({
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 8,
  },
  primary: {
    backgroundColor: "#0A2A4A",
  },
  secondary: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "#0A2A4A",
  },
  danger: {
    backgroundColor: "#e74c3c",
  },
  text: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  textSecondary: {
    color: "#0A2A4A",
  },
  // CAMBIO: Estilos para estado deshabilitado
  disabled: {
    backgroundColor: "#bdc3c7",
    opacity: 0.6,
  },
  textDisabled: {
    color: "#7f8c8d",
  },
});
