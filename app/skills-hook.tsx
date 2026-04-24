import { useRouter } from "expo-router";
import React, { useState } from "react";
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
import { Skill } from "../types/cv.types";

const SKILL_LEVELS: {
  label: string;
  value: "Básico" | "Intermedio" | "Avanzado" | "Experto";
}[] = [
  { label: "Básico", value: "Básico" },
  { label: "Intermedio", value: "Intermedio" },
  { label: "Avanzado", value: "Avanzado" },
  { label: "Experto", value: "Experto" },
];

export default function SkillsScreen() {
  const router = useRouter();
  const { cvData, addSkill, deleteSkill } = useCVContext();
  const [skillName, setSkillName] = useState("");
  const [selectedLevel, setSelectedLevel] = useState<
    "Básico" | "Intermedio" | "Avanzado" | "Experto"
  >("Básico");

  const handleAddSkill = () => {
    if (!skillName.trim()) {
      Alert.alert("Error", "Por favor ingresa el nombre de la habilidad");
      return;
    }

    const newSkill: Skill = {
      id: Date.now().toString(),
      name: skillName.trim(),
      level: selectedLevel,
    };

    addSkill(newSkill);
    setSkillName("");
    setSelectedLevel("Básico");
    Alert.alert("Éxito", "Habilidad agregada correctamente");
  };

  const handleDeleteSkill = (id: string) => {
    Alert.alert(
      "Confirmar",
      "¿Estás seguro de que deseas eliminar esta habilidad?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => deleteSkill(id),
        },
      ],
    );
  };

  return (
    <View style={styles.mainContainer}>
      <ScrollView style={styles.container}>
        <View>
          <Text style={styles.title}>Habilidades Técnicas</Text>

          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Agregar Nueva Habilidad</Text>

            <InputField
              label="Nombre de la Habilidad"
              value={skillName}
              onChangeText={setSkillName}
              placeholder="Ej: JavaScript, React, Python..."
            />

            <Text style={styles.label}>Nivel de Conocimiento</Text>
            <View style={styles.levelContainer}>
              {SKILL_LEVELS.map((level) => (
                <TouchableOpacity
                  key={level.value}
                  style={[
                    styles.levelButton,
                    selectedLevel === level.value && styles.levelButtonSelected,
                  ]}
                  onPress={() => setSelectedLevel(level.value)}
                >
                  <Text
                    style={[
                      styles.levelButtonText,
                      selectedLevel === level.value &&
                        styles.levelButtonTextSelected,
                    ]}
                  >
                    {level.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.addButton} onPress={handleAddSkill}>
              <Text style={styles.addButtonText}>Agregar Habilidad</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.listSection}>
            <Text style={styles.sectionTitle}>
              Habilidades Agregadas ({cvData.skills.length})
            </Text>

            {cvData.skills.length === 0 ? (
              <Text style={styles.emptyText}>
                No hay habilidades agregadas aún
              </Text>
            ) : (
              cvData.skills.map((skill) => (
                <View key={skill.id} style={styles.skillItem}>
                  <View style={styles.skillInfo}>
                    <Text style={styles.skillName}>{skill.name}</Text>
                    <Text style={styles.skillLevel}>{skill.level}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteSkill(skill.id)}
                  >
                    <Text style={styles.deleteButtonText}>Eliminar</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>

          <NavigationButton
            title="Volver"
            onPress={() => router.back()}
            variant="secondary"
            style={{ marginTop: 16 }}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#2c3e50",
    textAlign: "center",
  },
  formSection: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  listSection: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#2c3e50",
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "500",
    color: "#2c3e50",
    marginBottom: 8,
    marginTop: 16,
  },
  levelContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  levelButton: {
    flex: 1,
    minWidth: 80,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
    alignItems: "center",
  },
  levelButtonSelected: {
    backgroundColor: "#0A2A4A",
    borderColor: "#0A2A4A",
  },
  levelButtonText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  levelButtonTextSelected: {
    color: "#fff",
  },
  addButton: {
    backgroundColor: "#0A2A4A",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 16,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  skillItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    marginBottom: 8,
  },
  skillInfo: {
    flex: 1,
  },
  skillName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2c3e50",
    marginBottom: 4,
  },
  skillLevel: {
    fontSize: 14,
    color: "#666",
    backgroundColor: "#e9ecef",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  deleteButton: {
    backgroundColor: "#dc3545",
    padding: 8,
    borderRadius: 6,
  },
  deleteButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  emptyText: {
    textAlign: "center",
    color: "#666",
    fontStyle: "italic",
    padding: 20,
  },
});
