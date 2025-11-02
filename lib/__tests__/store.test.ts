import { useFavoritesStore } from "../store";
import { CurrencyPair } from "@/types/currency";

describe("Favorites Store", () => {
  beforeEach(() => {
    // Reset store before each test
    useFavoritesStore.setState({ favorites: [] });
  });

  it("should start with empty favorites", () => {
    const { favorites } = useFavoritesStore.getState();
    expect(favorites).toEqual([]);
  });

  it("should add a favorite", () => {
    const pair: CurrencyPair = { from: "USD", to: "EUR" };
    useFavoritesStore.getState().addFavorite(pair);

    const { favorites } = useFavoritesStore.getState();
    expect(favorites).toHaveLength(1);
    expect(favorites[0]).toEqual(pair);
  });

  it("should remove a favorite", () => {
    const pair: CurrencyPair = { from: "USD", to: "EUR" };
    useFavoritesStore.getState().addFavorite(pair);
    useFavoritesStore.getState().removeFavorite(pair);

    const { favorites } = useFavoritesStore.getState();
    expect(favorites).toHaveLength(0);
  });

  it("should check if pair is favorite", () => {
    const pair: CurrencyPair = { from: "USD", to: "EUR" };
    expect(useFavoritesStore.getState().isFavorite(pair)).toBe(false);

    useFavoritesStore.getState().addFavorite(pair);
    expect(useFavoritesStore.getState().isFavorite(pair)).toBe(true);
  });

  it("should not remove non-existing favorite", () => {
    const pair1: CurrencyPair = { from: "USD", to: "EUR" };
    const pair2: CurrencyPair = { from: "GBP", to: "JPY" };

    useFavoritesStore.getState().addFavorite(pair1);
    useFavoritesStore.getState().removeFavorite(pair2);

    const { favorites } = useFavoritesStore.getState();
    expect(favorites).toHaveLength(1);
    expect(favorites[0]).toEqual(pair1);
  });
});
