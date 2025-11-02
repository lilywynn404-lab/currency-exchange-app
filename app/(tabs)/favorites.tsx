import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StyleSheet,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useFavoritesStore } from "@/lib/store";
import { CurrencyPair } from "@/types/currency";
import { ThemeColors } from "@/constants/ThemeColors";
import { CURRENCY_NAMES } from "@/constants/CurrencyNames";
import { getFlagEmoji } from "@/constants/CurrencyFlags";

export default function FavoritesScreen() {
  const navigation = useNavigation();
  const { favorites, removeFavorite } = useFavoritesStore();

  const handleRemove = (pair: CurrencyPair) => {
    removeFavorite(pair);
  };

  const handleConvert = (pair: CurrencyPair) => {
    // Navigate to converter with preselected currencies
    navigation.navigate("index" as never);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={[
          "#0A0E4F",
          ThemeColors.gradient.start,
          ThemeColors.gradient.middle,
          ThemeColors.gradient.end,
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.gradient}
      >
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Favorites</Text>
            <Text style={styles.headerSubtitle}>Your saved currency pairs</Text>
          </View>

          {/* Card */}
          <View style={styles.cardWrapper}>
            <View style={styles.card}>
              {/* Empty State */}
              {favorites.length === 0 ? (
                <View style={styles.emptyState}>
                  <MaterialCommunityIcons
                    name="star-outline"
                    size={48}
                    color={ThemeColors.text.secondary}
                  />
                  <Text style={styles.emptyText}>No favorites yet</Text>
                  <Text style={styles.emptySubtext}>
                    Star currency pairs from the converter
                  </Text>
                </View>
              ) : (
                <View style={styles.listContainer}>
                  {favorites.map((pair, index) => (
                    <FavoriteItem
                      key={`${pair.from}-${pair.to}-${index}`}
                      pair={pair}
                      onRemove={() => handleRemove(pair)}
                      onConvert={() => handleConvert(pair)}
                      isLast={index === favorites.length - 1}
                    />
                  ))}
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

function FavoriteItem({
  pair,
  onRemove,
  onConvert,
  isLast,
}: {
  pair: CurrencyPair;
  onRemove: () => void;
  onConvert: () => void;
  isLast: boolean;
}) {
  const fromName = CURRENCY_NAMES[pair.from] || pair.from;
  const toName = CURRENCY_NAMES[pair.to] || pair.to;

  return (
    <>
      <TouchableOpacity
        style={styles.listItem}
        onPress={onConvert}
        activeOpacity={0.7}
      >
        {/* Flag Icon */}
        <View style={styles.flagContainer}>
          <Text style={styles.flagEmoji}>{getFlagEmoji(pair.from)}</Text>
        </View>

        {/* Currency Info */}
        <View style={styles.currencyInfo}>
          <Text style={styles.currencyCodes}>
            {pair.from} → {pair.to}
          </Text>
          <Text style={styles.currencyNames}>
            {fromName} / {toName}
          </Text>
        </View>

        {/* Star Icon - Yellow when favorited */}
        <TouchableOpacity
          onPress={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          style={styles.starButton}
          accessibilityRole="button"
          accessibilityLabel="Remove from favorites"
        >
          <MaterialCommunityIcons name="star" size={22} color="#F0B90B" />
        </TouchableOpacity>
      </TouchableOpacity>
      {!isLast && <View style={styles.itemDivider} />}
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: ThemeColors.gradient.start,
  },
  gradient: {
    flex: 1,
  },
  header: {
    paddingTop: 28,
    paddingBottom: 20,
    alignItems: "center",
  },
  headerTitle: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 18,
  },
  headerSubtitle: {
    color: "rgba(255,255,255,0.8)",
    marginTop: 4,
  },
  cardWrapper: {
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    maxWidth: 400,
    alignSelf: "center",
    width: "100%",
    ...(Platform.OS === "web"
      ? { boxShadow: "0 6px 12px rgba(0, 0, 0, 0.12)" }
      : {
          shadowColor: "#000",
          shadowOpacity: 0.12,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
          elevation: 5,
        }),
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: ThemeColors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: ThemeColors.text.secondary,
  },
  listContainer: {
    marginTop: 8,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 4,
    minHeight: 72,
  },
  flagContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: ThemeColors.background.light,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  flagEmoji: {
    fontSize: 28,
  },
  currencyInfo: {
    flex: 1,
    justifyContent: "center",
  },
  currencyCodes: {
    fontSize: 18,
    fontWeight: "700",
    color: ThemeColors.text.primary,
    marginBottom: 4,
  },
  currencyNames: {
    fontSize: 13,
    color: ThemeColors.text.secondary,
    fontWeight: "400",
  },
  starButton: {
    padding: 8,
    marginLeft: 8,
  },
  itemDivider: {
    height: 1,
    backgroundColor: ThemeColors.card.border,
    marginLeft: 64,
  },
});
