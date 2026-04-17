import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import {
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle,
} from "react-native";

// CAMBIO: Interfaz para el componente DatePicker sin conflicto con TextInputProps
interface DatePickerFieldProps {
  label: string;
  value?: Date;
  onChange: (date: Date) => void;
  error?: string;
  showError?: boolean;
  placeholder?: string;
  mode?: "date" | "time" | "datetime"; // Modo del selector
  display?: "default" | "spinner" | "inline" | "compact"; // Estilo de visualización
  style?: ViewStyle; // CAMBIO: Tipo específico para ViewStyle
  testID?: string; // Para identificación del picker de año
}

// CAMBIO: Formateador de fecha para mostrar en español
const formatDate = (date: Date): string => {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
  };
  return date.toLocaleDateString("es-ES", options);
};

// CAMBIO: Formateador de año para educación
const formatYear = (date: Date): string => {
  return date.getFullYear().toString();
};

export const DatePickerField = ({
  label,
  value,
  onChange,
  error,
  showError,
  placeholder = "Seleccionar fecha",
  mode = "date",
  display = Platform.OS === "ios" ? "inline" : "default",
  style,
  testID,
}: DatePickerFieldProps) => {
  const [showPicker, setShowPicker] = useState(false);

  // CAMBIO: Manejador para mostrar/ocultar el picker
  const handlePress = () => {
    setShowPicker(true);
  };

  // CAMBIO: Manejador para el cambio de fecha
  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowPicker(false);

    if (event.type === "set" && selectedDate) {
      onChange(selectedDate);
    }
  };

  // CAMBIO: Formatear el valor a mostrar
  const displayValue = value
    ? mode === "date" && testID === "year-picker"
      ? formatYear(value)
      : formatDate(value)
    : placeholder;

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>{label}</Text>

      {/* CAMBIO: Botón que abre el DatePicker */}
      <TouchableOpacity
        style={[styles.input, error && styles.inputError]}
        onPress={handlePress}
        activeOpacity={0.7}
      >
        <Text style={[styles.inputText, !value && styles.placeholderText]}>
          {displayValue}
        </Text>
      </TouchableOpacity>

      {/* CAMBIO: Mostrar mensaje de error si existe */}
      {showError && error && <Text style={styles.errorText}>{error}</Text>}

      {/* CAMBIO: DatePicker modal */}
      {showPicker && (
        <DateTimePicker
          value={value || new Date()}
          mode={mode}
          display={display}
          onChange={handleDateChange}
          maximumDate={new Date()} // No permitir fechas futuras
          minimumDate={new Date(1900, 0, 1)} // Fecha mínima razonable
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#F2C063",
    minHeight: 48,
    justifyContent: "center",
  },
  inputError: {
    borderColor: "#e74c3c",
  },
  inputText: {
    fontSize: 16,
    color: "#333",
  },
  placeholderText: {
    color: "#999",
  },
  errorText: {
    color: "#e74c3c",
    fontSize: 12,
    marginTop: 4,
  },
});
