import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { router, usePathname } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type TabItem = {
  label: string;
  route: '/' | '/chats' | '/messages' | '/moments' | '/settings' | '/contacts' | '/groups' | '/requests';
  icon: keyof typeof Ionicons.glyphMap;
};

export function CustomTabBar() {
  const pathname = usePathname();

  const inChatsMode =
    pathname === '/chats' ||
    pathname === '/contacts' ||
    pathname === '/groups' ||
    pathname === '/requests' ||
    pathname.startsWith('/chats/');

  const normalTabs: TabItem[] = [
    { label: 'Home', route: '/', icon: 'home' },
    { label: 'Chats', route: '/chats', icon: 'chatbubble-outline' },
    { label: 'Messages', route: '/messages', icon: 'mail-outline' },
    { label: 'Moments', route: '/moments', icon: 'images-outline' },
    { label: 'Settings', route: '/settings', icon: 'settings-outline' },
  ];

  const chatsTabs: TabItem[] = [
    { label: 'Home', route: '/', icon: 'home' },
    { label: 'Chats', route: '/chats', icon: 'chatbubble-outline' },
    { label: 'Contacts', route: '/contacts', icon: 'people-outline' },
    { label: 'Groups', route: '/groups', icon: 'people-circle-outline' },
    { label: 'Requests', route: '/requests', icon: 'person-add-outline' },
  ];

  const tabs = inChatsMode ? chatsTabs : normalTabs;

  const isActive = (route: TabItem['route']) => {
    if (route === '/') return pathname === '/';
    return pathname === route || pathname.startsWith(`${route}/`);
  };

  return (
    <View style={styles.wrap}>
      <BlurView intensity={35} tint="light" style={styles.bar}>
        {tabs.map((tab) => {
          const active = isActive(tab.route);

          return (
            <Pressable
              key={tab.route}
              onPress={() => router.replace(tab.route)}
              style={styles.item}
            >
              <Ionicons
                name={tab.icon}
                size={22}
                color={active ? '#7c3aed' : '#999'}
              />
              <Text style={[styles.label, active && styles.activeLabel]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
  position: 'absolute',
  left: 20,
  right: 20,
  bottom: 15,
  height: 90,
  zIndex: 999,
  elevation: 999,
},
  bar: {
    height: 70,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.55)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 4,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 12,
    marginTop: 4,
    color: '#999',
  },
  activeLabel: {
    color: '#7c3aed',
  },
});