import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useTheme } from '@/theme/ThemeContext';


type Product = {
  id: string;
  name: string;
  price: number;
  emoji: string;
  category: string;
  rating: number;
};

export function ShopContent() {
  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [coins, setCoins] = useState(5000);
  const [success, setSuccess] = useState<string | null>(null);

  const categories = ['All', 'Themes', 'Accessories', 'Gifts', 'Home', 'Tech'];

  const products: Product[] = [
    { id: '1', name: 'Heart Bracelet', price: 250, emoji: '💝', category: 'Accessories', rating: 4.8 },
    { id: '2', name: 'Couple Mug', price: 190, emoji: '☕', category: 'Home', rating: 4.9 },
    { id: '3', name: 'Love Letter Kit', price: 130, emoji: '💌', category: 'Gifts', rating: 4.7 },
    { id: '4', name: 'LED Heart Light', price: 300, emoji: '💡', category: 'Home', rating: 4.6 },
  ];

  const filtered =
    selectedCategory === 'All'
      ? products
      : products.filter((p) => p.category === selectedCategory);

  const toggleFav = (id: string) => {
    const newSet = new Set(favorites);
    newSet.has(id) ? newSet.delete(id) : newSet.add(id);
    setFavorites(newSet);
  };

  const buyItem = (item: Product) => {
    if (coins < item.price) return;
    setCoins((c) => c - item.price);
    setSuccess(item.name);
    setTimeout(() => setSuccess(null), 2000);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      
      {/* HEADER */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.foreground} />
        </Pressable>

        <Text style={styles.title}>Shop</Text>

        <View style={styles.coinBox}>
          <Text style={styles.coinText}>{coins}</Text>
        </View>
      </View>

      {/* SUCCESS */}
      {success && (
        <View style={styles.successBox}>
          <Text style={styles.successText}>Bought {success} 🎉</Text>
        </View>
      )}

      {/* CATEGORY */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
        {categories.map((c) => (
          <Pressable
            key={c}
            onPress={() => setSelectedCategory(c)}
            style={[
              styles.chip,
              selectedCategory === c && styles.chipActive,
            ]}
          >
            <Text
              style={[
                styles.chipText,
                selectedCategory === c && styles.chipTextActive,
              ]}
            >
              {c}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* PRODUCTS */}
      <View style={styles.grid}>
        {filtered.map((item) => (
          <View key={item.id} style={styles.card}>
            
            {/* emoji */}
            <View style={styles.emojiWrap}>
              <Text style={styles.emoji}>{item.emoji}</Text>
            </View>

            {/* name */}
            <Text style={styles.name}>{item.name}</Text>

            {/* rating */}
            <Text style={styles.rating}>⭐ {item.rating}</Text>

            {/* footer */}
            <View style={styles.footer}>
              <Text style={styles.price}>{item.price}</Text>

              <Pressable onPress={() => buyItem(item)} style={styles.buyBtn}>
                <Text style={styles.buyText}>Buy</Text>
              </Pressable>
            </View>

            {/* fav */}
            <Pressable
              style={styles.fav}
              onPress={() => toggleFav(item.id)}
            >
              <Ionicons
                name={favorites.has(item.id) ? 'heart' : 'heart-outline'}
                size={16}
                color={favorites.has(item.id) ? theme.colors.accent : theme.colors.mutedForeground || theme.colors.muted}
              />
            </Pressable>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
    },

    contentContainer: {
      paddingBottom: 190,
    },

    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 16,
    },

    title: {
      fontSize: 20,
      fontWeight: '800',
      color: theme.colors.foreground,
    },

    coinBox: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 10,
      backgroundColor: theme.colors.softBg || theme.colors.card,
    },

    coinText: {
      fontWeight: '700',
      color: theme.colors.foreground,
    },

    successBox: {
      margin: 16,
      padding: 12,
      borderRadius: 12,
      backgroundColor: theme.colors.softBg || theme.colors.card,
    },

    successText: {
      color: theme.colors.success || theme.colors.foreground,
      fontWeight: '700',
    },

    catRow: {
      paddingHorizontal: 16,
    },

    chip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginRight: 8,
    },

    chipActive: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },

    chipText: {
      color: theme.colors.foreground,
      fontSize: 12,
    },

    chipTextActive: {
      color: theme.colors.white || theme.colors.primaryForeground,
    },

    grid: {
      padding: 16,
      gap: 12,
    },

    card: {
      backgroundColor: theme.colors.card,
      borderRadius: 20,
      padding: 14,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },

    emojiWrap: {
      alignItems: 'center',
      marginBottom: 8,
    },

    emoji: {
      fontSize: 40,
    },

    name: {
      fontWeight: '700',
      color: theme.colors.foreground,
      marginBottom: 4,
    },

    rating: {
      fontSize: 12,
      color: theme.colors.mutedForeground || theme.colors.muted,
      marginBottom: 8,
    },

    footer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },

    price: {
      fontWeight: '800',
      color: theme.colors.primary,
    },

    buyBtn: {
      backgroundColor: theme.colors.primary,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
    },

    buyText: {
      color: theme.colors.white || theme.colors.primaryForeground,
      fontSize: 12,
      fontWeight: '700',
    },

    fav: {
      position: 'absolute',
      top: 10,
      right: 10,
    },
  });