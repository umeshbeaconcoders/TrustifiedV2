import React from 'react';
import { Pressable, View, Text, Platform, StyleSheet } from 'react-native';
import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { CommonActions } from '@react-navigation/native';
import { Home, ShieldCheck, Search, ShoppingBag, UserRound } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, useNavColors } from '../theme/tokens';
import type { TabParamList } from './types';
import { HomeScreen } from '../screens/home/HomeScreen';
import { ReportsScreen } from '../screens/reports/ReportsScreen';
import { SearchScreen } from '../screens/search/SearchScreen';
import { ShopScreen } from '../screens/shop/ShopScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';

const Tab = createBottomTabNavigator<TabParamList>();

/** Extra transparent headroom above the white bar so the raised Search circle is never clipped. */
const TAB_BAR_OVERHANG = 18;
const SEARCH_CIRCLE_SIZE = 44;

function CustomTabBar({ state, descriptors, navigation, insets }: BottomTabBarProps) {
  const nav = useNavColors();
  const hasHomeIndicator = insets.bottom > 0;
  const bottomPadding = hasHomeIndicator ? insets.bottom : Platform.OS === 'ios' ? 8 : 10;
  const barHeight = (Platform.OS === 'ios' ? 54 : 58) + bottomPadding;
  const horizontalInset = Math.max(insets.left, insets.right);

  return (
    <View
      pointerEvents="box-none"
      style={{
        height: barHeight + TAB_BAR_OVERHANG,
        marginTop: -TAB_BAR_OVERHANG,
        zIndex: 20,
        elevation: 8,
        overflow: 'visible',
      }}
    >
      {/* Visible white bar background starting below the transparent overhang */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: TAB_BAR_OVERHANG,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: nav.screenBackground,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: nav.border,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: nav.dark ? 0.3 : 0.06,
          shadowRadius: 10,
          elevation: 6,
        }}
      />

      <View
        pointerEvents="box-none"
        accessibilityRole="tablist"
        style={{
          flex: 1,
          flexDirection: 'row',
          paddingHorizontal: horizontalInset,
          zIndex: 2,
          elevation: 8,
        }}
      >
        {state.routes.map((route, index) => {
          const focused = index === state.index;
          const { options } = descriptors[route.key]!;
          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : typeof options.title === 'string'
                ? options.title
                : route.name;
          const color = focused ? nav.tabActive : nav.tabInactive;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.dispatch({
                ...CommonActions.navigate({ name: route.name, merge: true }),
                target: state.key,
              });
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          if (route.name === 'Search') {
            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                onLongPress={onLongPress}
                accessibilityRole="tab"
                accessibilityLabel={label}
                accessibilityState={{ selected: focused }}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  paddingTop: 4,
                  paddingBottom: bottomPadding,
                }}
              >
                <View
                  style={{
                    width: SEARCH_CIRCLE_SIZE,
                    height: SEARCH_CIRCLE_SIZE,
                    borderRadius: SEARCH_CIRCLE_SIZE / 2,
                    backgroundColor: colors.brand[600],
                    borderWidth: 3.5,
                    borderColor: nav.screenBackground,
                    alignItems: 'center',
                    justifyContent: 'center',
                    shadowColor: colors.brand[500],
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 6,
                    elevation: 10,
                  }}
                >
                  <Search color="#ffffff" size={18} />
                </View>
                <Text
                  allowFontScaling={false}
                  style={{
                    fontSize: 10,
                    lineHeight: 13,
                    fontWeight: '700',
                    color,
                    marginTop: 2,
                  }}
                >
                  {label}
                </Text>
              </Pressable>
            );
          }

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              onLongPress={onLongPress}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: focused }}
              style={{
                flex: 1,
                marginTop: TAB_BAR_OVERHANG,
                alignItems: 'center',
                justifyContent: 'flex-start',
                paddingTop: 7,
                paddingBottom: bottomPadding,
              }}
            >
              <View style={{ height: 22, alignItems: 'center', justifyContent: 'center' }}>
                {options.tabBarIcon?.({ focused, color, size: 22 })}
              </View>
              <Text
                allowFontScaling={false}
                numberOfLines={1}
                style={{
                  fontSize: 10,
                  lineHeight: 13,
                  fontWeight: '700',
                  color,
                  marginTop: 3,
                }}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Bottom-tab navigator for the app's top-level sections matching the responsive website. */
export function TabNavigator() {
  const nav = useNavColors();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      initialRouteName="ShopTab"
      safeAreaInsets={insets}
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: nav.tabActive,
        tabBarInactiveTintColor: nav.tabInactive,
        lazy: true,
      }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: 'Home', tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }}
      />
      <Tab.Screen
        name="Reports"
        component={ReportsScreen}
        listeners={({ navigation }) => ({
          tabPress: () => navigation.setParams({ fromDrawer: undefined }),
        })}
        options={{ tabBarLabel: 'Products', tabBarIcon: ({ color, size }) => <ShieldCheck color={color} size={size} /> }}
      />
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{ tabBarLabel: 'Search' }}
      />
      <Tab.Screen
        name="ShopTab"
        component={ShopScreen}
        options={{
          tabBarLabel: 'Shop',
          tabBarIcon: ({ color, size }) => <ShoppingBag color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Profile', tabBarIcon: ({ color, size }) => <UserRound color={color} size={size} /> }}
      />
    </Tab.Navigator>
  );
}
