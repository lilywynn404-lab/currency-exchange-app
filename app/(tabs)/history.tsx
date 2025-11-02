import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  Dimensions,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { LineChart } from "react-native-chart-kit";
import { ThemeColors } from "@/constants/ThemeColors";
import { CurrencyPicker } from "@/components/CurrencyPicker";
import { fetchRateHistory } from "@/lib/api";
import { HistoryPoint } from "@/types/currency";
import { Ionicons } from "@expo/vector-icons";
import { useCurrencySelectionStore } from "@/lib/store";

const SCREEN_W = Dimensions.get("window").width;

export default function HistoryScreen() {
  const { from, to, setFrom, setTo, swapCurrencies } =
    useCurrencySelectionStore();
  const [range, setRange] = useState<7 | 30>(7);

  const isSameCurrency = from === to;

  const { data, isLoading, isError, refetch, error, isFetching } = useQuery({
    queryKey: ["history", from, to, range],
    queryFn: () => fetchRateHistory(from, to, range),
    enabled: !!from && !!to && !isSameCurrency,
    staleTime: 1000 * 60 * 5, // 5 minutes - historical data changes slowly
    gcTime: 1000 * 60 * 30, // 30 minutes - keep in cache longer
    retry: 2, // Retry twice for reliability
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 3000),
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    refetchOnMount: false, // Use cache if available
    placeholderData: (previousData) => previousData,
  });

  // Generate flat line data for same currency
  const sameCurrencyData = useMemo(() => {
    if (!isSameCurrency) return [];
    const today = new Date();
    const points: HistoryPoint[] = [];
    for (let i = range - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      points.push({
        date: date.toISOString().slice(0, 10),
        rate: 1.0,
      });
    }
    return points;
  }, [isSameCurrency, range]);

  const displayData = isSameCurrency ? sameCurrencyData : data;
  const chart = useMemo(() => buildChartData(displayData ?? []), [displayData]);

  const handleRefresh = () => {
    setFrom("USD");
    setTo("THB");
    setRange(7);
    refetch();
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: ThemeColors.gradient.start }}
    >
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            {`Rate history: ${from} → ${to}`}
          </Text>
          <Text style={styles.headerSubtitle}>Last {range} days</Text>
        </View>

        {/* Card */}
        <View style={styles.cardWrapper}>
          <View style={styles.card}>
            {/* From Currency */}
            <View style={styles.currencyInputGroup}>
              <Text style={styles.inputLabel}>From</Text>
              <CurrencyPicker
                value={from}
                onValueChange={setFrom}
                label=""
                showFullName={false}
              />
            </View>

            {/* Swap Button */}
            <View style={styles.swapRow}>
              <TouchableOpacity
                onPress={swapCurrencies}
                style={styles.swapBtn}
                accessibilityRole="button"
                accessibilityLabel="Swap currencies"
              >
                <Ionicons name="swap-vertical" size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {/* To Currency */}
            <View style={styles.currencyInputGroup}>
              <Text style={styles.inputLabel}>To</Text>
              <CurrencyPicker
                value={to}
                onValueChange={setTo}
                label=""
                showFullName={false}
              />
            </View>

            {/* range toggle */}
            <View style={styles.segment}>
              <SegmentButton
                active={range === 7}
                onPress={() => setRange(7)}
                text="7D"
              />
              <SegmentButton
                active={range === 30}
                onPress={() => setRange(30)}
                text="30D"
              />
              <TouchableOpacity
                onPress={handleRefresh}
                style={styles.refreshBtn}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Refresh and reset to default"
              >
                <Ionicons
                  name="refresh"
                  size={16}
                  color={ThemeColors.text.white}
                />
              </TouchableOpacity>
            </View>

            {/* Same Currency Message */}
            {isSameCurrency && (
              <View style={styles.sameCurrencyBox}>
                <Text style={styles.sameCurrencyText}>
                  Same currency selected — rate is 1.00
                </Text>
              </View>
            )}

            {/* content */}
            {!isSameCurrency && (isLoading || (isFetching && !data)) ? (
              <View style={styles.center}>
                <ActivityIndicator size="large" color={ThemeColors.icon.blue} />
                <Text style={styles.loadingText}>Loading history…</Text>
              </View>
            ) : isError && !isSameCurrency ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>
                  {error instanceof Error
                    ? error.message
                    : "Failed to load history. Please try again later."}
                </Text>
                <TouchableOpacity
                  onPress={() => refetch()}
                  style={styles.retryButton}
                  accessibilityRole="button"
                  accessibilityLabel="Retry"
                >
                  <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : displayData && displayData.length > 0 ? (
              <>
                {/* Background fetching indicator */}
                {isFetching && data && !isSameCurrency && (
                  <View style={styles.refreshingBanner}>
                    <ActivityIndicator
                      size="small"
                      color={ThemeColors.button.primary}
                    />
                    <Text style={styles.refreshingText}>Updating…</Text>
                  </View>
                )}

                <LineChart
                  data={chart}
                  width={Math.min(SCREEN_W - 64, 368)}
                  height={220}
                  chartConfig={{
                    backgroundGradientFrom: "#ffffff",
                    backgroundGradientTo: "#ffffff",
                    decimalPlaces: isSameCurrency ? 2 : 4,
                    color: (o = 1) => `rgba(11, 60, 218, ${o})`,
                    labelColor: (o = 1) => `rgba(100, 116, 139, ${o})`,
                    propsForDots: { r: "2" },
                  }}
                  bezier={false}
                  style={{ borderRadius: 12 }}
                />

                {/* mini table */}
                <View style={{ marginTop: 16 }}>
                  <Text style={styles.tableTitle}>
                    Daily rates (most recent last)
                  </Text>
                  <ScrollView
                    style={styles.tableScrollView}
                    showsVerticalScrollIndicator={true}
                  >
                    {displayData.map((p) => (
                      <View key={p.date} style={styles.rowTable}>
                        <Text style={styles.cellDate}>{p.date}</Text>
                        <Text style={styles.cellRate}>
                          {formatNumber(p.rate)} {to}
                        </Text>
                      </View>
                    ))}
                  </ScrollView>
                </View>
              </>
            ) : (
              <View style={styles.placeholderBox}>
                <Text style={styles.placeholder}>
                  No history available for this currency pair.
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* -------- helpers -------- */

function buildChartData(points: HistoryPoint[]) {
  // Handle empty or single point data
  if (points.length === 0) {
    return {
      labels: [""],
      datasets: [{ data: [0] }],
      legend: [],
    };
  }

  if (points.length === 1) {
    // Duplicate the single point so the chart can render
    return {
      labels: [points[0].date.slice(5), ""],
      datasets: [{ data: [points[0].rate, points[0].rate] }],
      legend: [],
    };
  }

  // Make sparser labels (max ~8) for readability
  const n = points.length;
  const step = Math.max(1, Math.floor(n / 8));
  const labels = points.map((p, i) => (i % step === 0 ? p.date.slice(5) : ""));

  return {
    labels,
    datasets: [{ data: points.map((p) => p.rate) }],
    legend: [],
  };
}

function formatNumber(n: number) {
  return Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

function SegmentButton({
  active,
  onPress,
  text,
}: {
  active: boolean;
  onPress: () => void;
  text: string;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.segmentBtn,
        active
          ? { backgroundColor: ThemeColors.button.primary }
          : { backgroundColor: "#eef2ff" },
      ]}
      accessible={true}
      accessibilityRole="button"
    >
      <Text
        style={[
          styles.segmentText,
          active ? { color: "#fff" } : { color: ThemeColors.button.primary },
        ]}
      >
        {text}
      </Text>
    </TouchableOpacity>
  );
}

/* -------- styles -------- */

const styles = StyleSheet.create({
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
  cardWrapper: { paddingHorizontal: 16 },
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
  currencyInputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 12,
    color: ThemeColors.text.secondary,
    marginBottom: 6,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  swapRow: {
    alignItems: "center",
    justifyContent: "center",
    height: 56,
    marginVertical: 0,
    paddingHorizontal: 4,
  },
  swapBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#9CA3AF",
    justifyContent: "center",
    alignItems: "center",
  },

  segment: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  segmentBtn: {
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  segmentText: { fontWeight: "700" },
  refreshBtn: {
    marginLeft: "auto",
    height: 32,
    width: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: ThemeColors.button.primary,
  },

  center: {
    height: 220,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 12,
    color: ThemeColors.text.secondary,
    fontSize: 14,
  },
  refreshingBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
    marginBottom: 12,
    backgroundColor: "#EFF6FF",
    borderRadius: 8,
    gap: 8,
  },
  refreshingText: {
    fontSize: 13,
    color: ThemeColors.button.primary,
    fontWeight: "500",
  },
  errorBox: {
    marginTop: 0,
    marginBottom: 12,
    padding: 12,
    backgroundColor: "#FEF2F2",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FEE2E2",
  },
  errorText: {
    color: "#EF4444",
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
    marginBottom: 12,
  },
  retryButton: {
    backgroundColor: "#EF4444",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: "center",
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  placeholderBox: {
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholder: {
    color: "#667085",
    fontSize: 14,
    textAlign: "center",
  },
  sameCurrencyBox: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: "#FEF9C3",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FDE047",
  },
  sameCurrencyText: {
    fontSize: 14,
    color: "#854D0E",
    fontWeight: "500",
    textAlign: "center",
  },

  tableTitle: {
    fontWeight: "700",
    marginBottom: 6,
    color: "#101828",
  },
  tableScrollView: {
    maxHeight: 400,
  },
  rowTable: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomColor: "#f1f5f9",
    borderBottomWidth: 1,
  },
  cellDate: { color: "#667085", width: 110 },
  cellRate: { color: "#101828", fontWeight: "600" },

  note: { marginTop: 10, color: "#667085", fontSize: 12 },
});
