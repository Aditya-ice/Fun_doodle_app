import { Tabs } from 'expo-router';
import { Image, PenTool, Settings } from 'lucide-react-native';
import { colors } from '@/constants/theme';
import { usePartner } from '@/hooks/usePartner';

export default function AppLayout() {
  usePartner();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.blushDeep,
        tabBarInactiveTintColor: colors.dust,
        tabBarStyle: {
          backgroundColor: 'rgba(255, 248, 242, 0.95)',
          borderTopColor: colors.silk,
          height: 84,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontFamily: 'DMSans_500Medium',
          fontSize: 11,
        },
      }}
    >
      <Tabs.Screen
        name="canvas"
        options={{
          title: 'Canvas',
          tabBarIcon: ({ color, size }) => <PenTool color={color} size={size - 2} strokeWidth={1.75} />,
        }}
      />
      <Tabs.Screen
        name="gallery"
        options={{
          title: 'Gallery',
          tabBarIcon: ({ color, size }) => <Image color={color} size={size - 2} strokeWidth={1.75} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size - 2} strokeWidth={1.75} />,
        }}
      />
      <Tabs.Screen name="gallery/[id]" options={{ href: null }} />
    </Tabs>
  );
}
