import React, {
  useState,
  useMemo,
  useRef,
  useEffect,
  useCallback,
} from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Animated,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useQuery } from "@tanstack/react-query";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { CurrencyPicker } from "@/components/CurrencyPicker";
import { fetchExchangeRate } from "@/lib/api";
import { useFavoritesStore, useCurrencySelectionStore } from "@/lib/store";
import { CurrencyPair } from "@/types/currency";
import { CURRENCY_NAMES } from "@/constants/CurrencyNames";
import { ThemeColors } from "@/constants/ThemeColors";

const SCREEN_WIDTH = Dimensions.get("window").width;
const IS_MOBILE = SCREEN_WIDTH < 768;

export default function ConverterScreen() {
  const [amount, setAmount] = useState("1.00");
  const [toAmount, setToAmount] = useState("");
  const [editingField, setEditingField] = useState<"from" | "to">("from");
  const [isFromAmountFocused, setIsFromAmountFocused] = useState(false);
  const [isToAmountFocused, setIsToAmountFocused] = useState(false);
  const swapRotation = useRef(new Animated.Value(0)).current;
  const isSwapping = useRef(false);

  const {
    from,
    to,
    setFrom,
    setTo,
    swapCurrencies: swapCurrenciesStore,
  } = useCurrencySelectionStore();

  // Reset editing field and toAmount when currencies change (but not during swap)
  useEffect(() => {
    if (!isSwapping.current) {
      // When currency changes, reset to "from" field editing and clear toAmount
      setEditingField("from");
      setToAmount("");
    }
    // Reset the swapping flag after the effect runs
    isSwapping.current = false;
  }, [from, to]);

  const { isFavorite, addFavorite, removeFavorite } = useFavoritesStore();
  const pair: CurrencyPair = { from, to };
  const isFav = isFavorite(pair);

  const parsedAmount = Number(amount) || 1;
  const parsedToAmount = Number(toAmount) || 0;
  const isSameCurrency = from === to;

  // Fetch exchange rate for 1 unit (better caching) - calculate conversion client-side
  const { data, isLoading, isError, error, refetch, isRefetching, isFetching } =
    useQuery({
      queryKey: ["exchange-rate", from, to],
      queryFn: () => fetchExchangeRate(1, from, to),
      enabled: !!from && !!to && !isSameCurrency,
      staleTime: 1000 * 60 * 3, // 3 minutes - rates don't change that often
      gcTime: 1000 * 60 * 30, // 30 minutes - keep in cache longer
      retry: 2, // Retry twice for reliability
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 3000),
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchOnMount: false, // Use cache if available (don't always refetch)
      // Keep showing previous data while fetching new data (smooth UX)
      placeholderData: (previousData) => previousData,
    });

  // Check if data is valid for current currency selection
  const hasValidData = useMemo(() => {
    if (isSameCurrency) return true;
    // Verify we have valid rate data for the target currency
    if (!data || !data.rates) return false;

    const rate = data.rates[to];
    return typeof rate === "number" && !isNaN(rate) && rate > 0;
  }, [data, to, isSameCurrency]);

  const converted = useMemo(() => {
    if (isSameCurrency) {
      return editingField === "from" ? parsedAmount : parsedToAmount;
    }

    if (!hasValidData || !data) return undefined;

    const rate = data.rates[to];

    if (editingField === "from") {
      // User is editing the "from" amount, calculate "to" amount
      return parsedAmount * rate;
    } else {
      // User is editing the "to" amount, just return it
      return parsedToAmount;
    }
  }, [
    parsedAmount,
    parsedToAmount,
    data,
    to,
    editingField,
    isSameCurrency,
    hasValidData,
  ]);

  const calculateFromAmount = useMemo(() => {
    if (isSameCurrency && editingField === "to") {
      return parsedToAmount;
    }

    if (!hasValidData || !data) return parsedAmount;

    if (editingField === "to" && parsedToAmount > 0) {
      // User is editing "to" amount, calculate "from" amount
      const rate = data.rates[to];
      return parsedToAmount / rate;
    }

    return parsedAmount;
  }, [
    parsedToAmount,
    data,
    to,
    editingField,
    parsedAmount,
    isSameCurrency,
    hasValidData,
  ]);

  const inverse = useMemo(() => {
    if (isSameCurrency) return 1.0;
    if (!hasValidData || !data) return undefined;

    // API returns rate for 1 unit, so this is our exchange rate
    return data.rates[to];
  }, [data, to, isSameCurrency, hasValidData]);

  const toggleFavorite = () => {
    if (isFavorite(pair)) {
      removeFavorite(pair);
    } else {
      addFavorite(pair);
    }
  };

  // Format number with commas (like Binance)
  const formatNumberWithCommas = (value: string): string => {
    if (!value || value === "") return "";

    // Remove all non-digit characters except decimal point
    const cleanValue = value.replace(/[^\d.]/g, "");
    if (!cleanValue) return "";

    // Split by decimal point
    const parts = cleanValue.split(".");
    const integerPart = parts[0] || "";
    const decimalPart = parts[1];

    // Format integer part with commas
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    // Combine with decimal part if exists
    if (decimalPart !== undefined) {
      return `${formattedInteger}.${decimalPart}`;
    }
    return formattedInteger;
  };

  // Parse formatted number back to raw string (remove commas)
  const parseFormattedNumber = (value: string): string => {
    return value.replace(/,/g, "");
  };

  const handleFromAmountChange = (text: string) => {
    // Remove commas first, then validate
    const withoutCommas = parseFormattedNumber(text);

    // Only allow numbers and one decimal point
    const validText = withoutCommas.replace(/[^0-9.]/g, "");

    // Prevent multiple decimal points
    const parts = validText.split(".");
    const sanitized =
      parts.length > 2 ? parts[0] + "." + parts.slice(1).join("") : validText;

    // Store raw number internally
    setAmount(sanitized);
    setEditingField("from");
  };

  const handleToAmountChange = (text: string) => {
    // Remove commas first, then validate
    const withoutCommas = parseFormattedNumber(text);

    // Only allow numbers and one decimal point
    const validText = withoutCommas.replace(/[^0-9.]/g, "");

    // Prevent multiple decimal points
    const parts = validText.split(".");
    const sanitized =
      parts.length > 2 ? parts[0] + "." + parts.slice(1).join("") : validText;

    // Store raw number internally
    setToAmount(sanitized);
    setEditingField("to");
  };

  const handleFromAmountBlur = () => {
    if (amount && !isNaN(Number(amount))) {
      const num = Number(amount);
      if (num === 0) {
        setAmount("1.00");
      } else {
        setAmount(num.toFixed(2));
      }
    } else if (!amount) {
      setAmount("1.00");
    }
  };

  const handleToAmountBlur = () => {
    if (toAmount && !isNaN(Number(toAmount))) {
      const num = Number(toAmount);
      setToAmount(num.toFixed(2));
    }
  };

  const swapCurrencies = useCallback(() => {
    // Set flag to prevent reset during swap
    isSwapping.current = true;

    // Swap currencies in store (syncs with history screen)
    swapCurrenciesStore();

    // Swap amounts too
    const tempAmount = amount;
    setAmount(
      toAmount || (converted !== undefined ? formatNumber(converted) : "")
    );
    setToAmount(tempAmount);
    setEditingField(editingField === "from" ? "to" : "from");

    // Animate swap icon rotation
    Animated.sequence([
      Animated.timing(swapRotation, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(swapRotation, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [
    swapCurrenciesStore,
    amount,
    toAmount,
    converted,
    editingField,
    swapRotation,
  ]);

  const rotateInterpolation = swapRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  };

  const formatRate = (num: number) => {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  };

  const formatUpdated = (iso: string) => {
    try {
      const d = new Date(iso);
      return (
        d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }) +
        ", " +
        d.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          timeZoneName: "short",
        })
      );
    } catch {
      return iso;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.select({ ios: "padding", android: undefined })}
      >
        <LinearGradient
          colors={[
            "#0A0E4F",
            ThemeColors.gradient.start,
            ThemeColors.gradient.middle,
            ThemeColors.gradient.end,
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.header}
        >
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ flexGrow: 1 }}
            refreshControl={
              <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
            }
          >
            <View style={styles.headerContent}>
              <View style={styles.headerTitleWrap}>
                <Text style={styles.headerTitle} accessibilityRole="header">
                  {formatNumber(parsedAmount)} {from} to {to} - Convert{" "}
                  {CURRENCY_NAMES[from] || from} to {CURRENCY_NAMES[to] || to}
                </Text>
                <Text style={styles.headerSubtitle}>Currency Converter</Text>
              </View>
            </View>

            {/* Card */}
            <View style={styles.cardWrapper}>
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <TouchableOpacity
                    onPress={toggleFavorite}
                    style={styles.favButtonTop}
                    accessibilityRole="button"
                    accessibilityLabel={
                      isFav ? "Remove favorite" : "Add to favorites"
                    }
                  >
                    <MaterialCommunityIcons
                      name={isFav ? "star" : "star-outline"}
                      size={22}
                      color={isFav ? "#F0B90B" : ThemeColors.text.secondary}
                    />
                  </TouchableOpacity>
                </View>

                {/* From Currency with Amount Input */}
                <View style={styles.currencyInputGroup}>
                  <Text style={styles.inputLabel}>From</Text>
                  <View style={styles.currencyInputRow}>
                    <View
                      style={[
                        styles.amountInputContainer,
                        isFromAmountFocused &&
                          styles.amountInputContainerFocused,
                      ]}
                    >
                      <TextInput
                        value={
                          editingField === "to" &&
                          calculateFromAmount !== undefined
                            ? formatNumberWithCommas(
                                formatNumber(calculateFromAmount).replace(
                                  /,/g,
                                  ""
                                )
                              )
                            : formatNumberWithCommas(amount)
                        }
                        onChangeText={handleFromAmountChange}
                        onFocus={() => setIsFromAmountFocused(true)}
                        onBlur={() => {
                          setIsFromAmountFocused(false);
                          handleFromAmountBlur();
                        }}
                        keyboardType="decimal-pad"
                        style={[
                          styles.amountInput,
                          Platform.OS === "web" &&
                            ({ outlineStyle: "none" } as any),
                        ]}
                      />
                    </View>
                    <View style={styles.currencyPickerContainer}>
                      <CurrencyPicker
                        value={from}
                        onValueChange={setFrom}
                        label=""
                        showFullName={false}
                      />
                    </View>
                  </View>
                </View>

                <View style={styles.swapRow}>
                  <TouchableOpacity
                    onPress={swapCurrencies}
                    style={styles.swapBtn}
                    accessibilityRole="button"
                    accessibilityLabel="Swap currencies"
                    activeOpacity={0.7}
                  >
                    <Animated.View
                      style={{
                        transform: [{ rotate: rotateInterpolation }],
                      }}
                    >
                      <Ionicons
                        name="swap-vertical"
                        size={20}
                        color="#6B7280"
                      />
                    </Animated.View>
                  </TouchableOpacity>
                </View>

                {/* To Currency with Amount Input */}
                <View style={styles.currencyInputGroup}>
                  <Text style={styles.inputLabel}>To</Text>
                  <View style={styles.currencyInputRow}>
                    <View
                      style={[
                        styles.amountInputContainer,
                        isToAmountFocused && styles.amountInputContainerFocused,
                      ]}
                    >
                      <TextInput
                        value={
                          editingField === "to"
                            ? formatNumberWithCommas(toAmount)
                            : converted !== undefined && converted > 0
                            ? formatNumberWithCommas(
                                formatNumber(converted).replace(/,/g, "")
                              )
                            : ""
                        }
                        placeholder="0.00"
                        placeholderTextColor={ThemeColors.text.secondary}
                        onChangeText={handleToAmountChange}
                        onFocus={() => setIsToAmountFocused(true)}
                        onBlur={() => {
                          setIsToAmountFocused(false);
                          handleToAmountBlur();
                        }}
                        keyboardType="decimal-pad"
                        style={[
                          styles.amountInput,
                          styles.resultAmount,
                          Platform.OS === "web" &&
                            ({ outlineStyle: "none" } as any),
                        ]}
                      />
                    </View>
                    <View style={styles.currencyPickerContainer}>
                      <CurrencyPicker
                        value={to}
                        onValueChange={setTo}
                        label=""
                        showFullName={false}
                      />
                    </View>
                  </View>
                </View>

                {/* Divider */}
                {converted !== undefined &&
                  converted > 0 &&
                  inverse !== undefined &&
                  inverse > 0 && <View style={styles.divider} />}

                {/* Same Currency Message */}
                {isSameCurrency && (
                  <View style={styles.sameCurrencyBox}>
                    <Text style={styles.sameCurrencyText}>
                      Same currency selected — rate is 1.00
                    </Text>
                  </View>
                )}

                {/* Loading Indicator */}
                {!isSameCurrency &&
                  !hasValidData &&
                  (isFetching || isLoading) &&
                  !isError && (
                    <View style={styles.loadingBox}>
                      <ActivityIndicator
                        size="small"
                        color={ThemeColors.button.primary}
                      />
                      <Text style={styles.loadingText}>
                        Fetching latest rate…
                      </Text>
                    </View>
                  )}

                {/* Exchange Rate Display */}
                {converted !== undefined &&
                  converted > 0 &&
                  inverse !== undefined &&
                  inverse > 0 &&
                  hasValidData &&
                  !isError && (
                    <View style={styles.rateDisplay}>
                      <Text style={styles.rateMainText}>
                        1 {from} = {formatRate(inverse)} {to}
                      </Text>
                      {data && !isSameCurrency && (
                        <Text style={styles.rateMeta}>
                          Last updated {formatUpdated(data.date)}
                        </Text>
                      )}
                      {isSameCurrency && (
                        <Text style={styles.rateMeta}>
                          Last updated{" "}
                          {new Date().toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                          ,{" "}
                          {new Date().toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                            timeZoneName: "short",
                          })}
                        </Text>
                      )}
                    </View>
                  )}

                {/* Error Display */}
                {isError && !isSameCurrency && (
                  <View style={styles.errorBox}>
                    <Text style={styles.errorText}>
                      {error instanceof Error
                        ? error.message
                        : "Failed to fetch exchange rate. Please check your internet connection or try again later."}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </ScrollView>

          {/* Currency Picker Modal handled by CurrencyPicker component */}
        </LinearGradient>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* ----------------- Styles ----------------- */

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: ThemeColors.gradient.start,
  },
  header: {
    flex: 1,
  },
  headerContent: {
    alignItems: "center",
    width: "100%",
    paddingTop: 24,
    paddingHorizontal: 16,
  },
  headerTitleWrap: {
    width: "100%",
    maxWidth: 900,
    paddingHorizontal: 16,
    alignSelf: "center",
  },
  headerTitle: {
    color: ThemeColors.text.white,
    fontSize: IS_MOBILE ? 18 : 20,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 28,
    flexShrink: 1,
  },
  headerSubtitle: {
    marginTop: 6,
    textAlign: "center",
    color: "rgba(255,255,255,0.75)",
    fontSize: IS_MOBILE ? 13 : 14,
    fontWeight: "400",
  },
  cardWrapper: {
    paddingHorizontal: 16,
    paddingVertical: 24,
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
    position: "relative",
  },
  cardHeader: {
    position: "absolute",
    top: 4,
    right: 16,
    zIndex: 10,
  },
  favButtonTop: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  inputLabel: {
    fontSize: 12,
    color: ThemeColors.text.secondary,
    marginBottom: 6,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  inputBox: {
    borderWidth: 2,
    borderColor: ThemeColors.card.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
    justifyContent: "center",
    backgroundColor: ThemeColors.background.light,
  },
  input: {
    fontSize: 20,
    fontWeight: "700",
    color: ThemeColors.text.primary,
  },
  currencyInputGroup: {
    marginBottom: 16,
  },
  currencyInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    height: 56,
  },
  amountInputContainer: {
    flex: 1,
    minWidth: 0,
    height: 56,
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#D1D5DB",
    overflow: "hidden",
  },
  amountInputContainerFocused: {
    borderColor: "#2563EB",
  },
  amountInput: {
    fontSize: 24,
    fontWeight: "700",
    color: ThemeColors.text.primary,
    padding: 0,
    flexShrink: 1,
  },
  resultAmount: {
    fontSize: 24,
    fontWeight: "700",
    color: ThemeColors.button.primary,
    flexShrink: 1,
    minWidth: 0,
  },
  resultPlaceholder: {
    fontSize: 24,
    fontWeight: "700",
    color: ThemeColors.text.secondary,
  },
  resultLoader: {
    paddingVertical: 8,
  },
  currencyPickerContainer: {
    width: 140,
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
  divider: {
    height: 1,
    backgroundColor: ThemeColors.card.border,
    marginTop: 20,
    marginBottom: 16,
  },
  rateDisplay: {
    marginTop: 0,
    marginBottom: 12,
  },
  rateMainText: {
    fontSize: IS_MOBILE ? 16 : 18,
    color: "#1E40AF",
    fontWeight: "700",
    marginBottom: 6,
  },
  rateMeta: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "400",
  },
  sameCurrencyBox: {
    marginTop: 0,
    marginBottom: 12,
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
  loadingBox: {
    marginTop: 0,
    marginBottom: 12,
    padding: 12,
    backgroundColor: "#EFF6FF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#DBEAFE",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  loadingText: {
    fontSize: 14,
    color: "#1E40AF",
    fontWeight: "500",
  },
  errorBox: {
    marginTop: 16,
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
  },
  disclaimer: {
    marginTop: 16,
    color: ThemeColors.text.secondary,
    fontSize: 12,
    lineHeight: 16,
  },
});
