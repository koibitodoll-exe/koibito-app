import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { CustomTabBar } from '../../components/CustomTabBar';

export default function TabLayout() {
  return (
    <View style={{ 
      flex: 1, 
      overflow: 'hidden',
      paddingBottom: 105 
      }}
      >
      <Tabs
        tabBar={() => <CustomTabBar />}
        screenOptions={{
          headerShown: false,
          sceneStyle: {
            backgroundColor: '#F3EDF8',
          },
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home' }} />
        <Tabs.Screen name="chats" options={{ title: 'Chats' }} />
        <Tabs.Screen name="messages" options={{ title: 'Messages' }} />
        <Tabs.Screen name="moments" options={{ title: 'Moments' }} />
        <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
      </Tabs>
    </View>
  );
}