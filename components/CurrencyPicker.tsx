import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  TextInput,
  Platform,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { CURRENCY_LIST } from "@/types/currency";
import { CURRENCY_NAMES } from "@/constants/CurrencyNames";
import { getFlagEmoji } from "@/constants/CurrencyFlags";
import { ThemeColors } from "@/constants/ThemeColors";

export function CurrencyPicker({
  value,
  onValueChange,
  label = "",
  showFullName = false,
}: {
  value: string;
  onValueChange: (v: string) => void;
  label?: string;
  showFullName?: boolean;
}) {
  const [modalVisible, setModalVisible] = useState(false);
  const [searchText, setSearchText] = useState("");

  const filteredCurrencies = CURRENCY_LIST.filter((c) => {
    const name = CURRENCY_NAMES[c] || c;
    const q = searchText.trim().toLowerCase();
    return !q || c.toLowerCase().includes(q) || name.toLowerCase().includes(q);
  });

  const handleSelectCurrency = (item: string) => {
    onValueChange(item);
    setModalVisible(false);
    setSearchText("");
  };

  return (
    <>
      {/* Label */}
      {label ? (
        <Text
          style={{
            fontSize: 12,
            color: ThemeColors.text.secondary,
            marginBottom: 6,
            fontWeight: "600",
            textTransform: "uppercase",
          }}
        >
          {label}
        </Text>
      ) : null}

      {/* Trigger */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => setModalVisible(true)}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel="Select currency"
        style={{
          backgroundColor: ThemeColors.card.white,
          borderWidth: 1,
          borderColor: ThemeColors.button.primary,
          borderRadius: 8,
          height: 56,
          paddingHorizontal: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            flex: 1,
            minWidth: 0,
          }}
        >
          <Text style={{ fontSize: 22, marginRight: 10 }}>
            {getFlagEmoji(value)}
          </Text>
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{
              fontSize: 16,
              fontWeight: "700",
              color: ThemeColors.text.primary,
              flexShrink: 1,
            }}
          >
            {showFullName
              ? `${value} - ${CURRENCY_NAMES[value] || value}`
              : value || "Select"}
          </Text>
        </View>
        <MaterialIcons
          name="keyboard-arrow-down"
          size={20}
          color={ThemeColors.text.secondary}
          style={{ marginLeft: 8 }}
        />
      </TouchableOpacity>

      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        {/* Dark overlay */}
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.6)",
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 20,
          }}
        >
          {/* Popup card */}
          <View
            style={{
              backgroundColor: "#FFFFFF",
              width: "100%",
              maxWidth: 400,
              borderRadius: 16,
              maxHeight: "80%",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: 16,
                paddingVertical: 14,
                borderBottomWidth: 1,
                borderBottomColor: "#E5E7EB",
                backgroundColor: ThemeColors.gradient.start,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "700",
                  color: "#fff",
                }}
              >
                Select Currency
              </Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <MaterialIcons name="close" size={22} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* Search */}
            <View
              style={{
                paddingHorizontal: 16,
                paddingVertical: 10,
                borderBottomWidth: 1,
                borderBottomColor: "#E5E7EB",
                backgroundColor: "#F9FAFB",
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  borderRadius: 8,
                  paddingHorizontal: 10,
                  backgroundColor: "#FFFFFF",
                }}
              >
                <MaterialIcons name="search" size={20} color="#9CA3AF" />
                <TextInput
                  placeholder="Search currency..."
                  placeholderTextColor="#9CA3AF"
                  style={[
                    {
                      flex: 1,
                      paddingVertical: 6,
                      fontSize: 14,
                    },
                    Platform.OS === "web" && ({ outlineStyle: "none" } as any),
                  ]}
                  value={searchText}
                  onChangeText={setSearchText}
                />
                {searchText.length > 0 && (
                  <TouchableOpacity
                    onPress={() => setSearchText("")}
                    accessible={true}
                    accessibilityRole="button"
                    accessibilityLabel="Clear search"
                  >
                    <MaterialIcons name="close" size={18} color="#9CA3AF" />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Currency List */}
            <FlatList
              data={filteredCurrencies}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => handleSelectCurrency(item)}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel={`Select ${item}`}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 12,
                    paddingHorizontal: 16,
                    borderBottomWidth: 1,
                    borderBottomColor: "#F3F4F6",
                    backgroundColor:
                      item === value ? "rgba(37,99,235,0.08)" : "transparent",
                  }}
                >
                  <Text style={{ fontSize: 22, marginRight: 10 }}>
                    {getFlagEmoji(item)}
                  </Text>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontWeight: item === value ? "700" : "500",
                        color: "#111827",
                        fontSize: 15,
                      }}
                    >
                      {item} - {CURRENCY_NAMES[item] || item}
                    </Text>
                  </View>
                  {item === value && (
                    <MaterialIcons
                      name="check"
                      size={18}
                      color={ThemeColors.button.primary}
                    />
                  )}
                </TouchableOpacity>
              )}
              style={{ maxHeight: 350 }}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}
