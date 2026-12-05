import React from 'react';
import { AccessibilityRole, AccessibilityState, Pressable, StyleProp, ViewStyle } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
interface ScalePressableProps {
    children: React.ReactNode;
    onPress?: () => void;
    style?: StyleProp<ViewStyle>;
    activeScale?: number;
    accessibilityLabel?: string;
    accessibilityHint?: string;
    accessibilityRole?: AccessibilityRole;
    accessibilityState?: AccessibilityState;
    disabled?: boolean;
    duration?: number
}

export const ScalePressable = ({
    children,
    onPress,
    style,
    activeScale = 0.95,
    accessibilityLabel,
    accessibilityHint,
    accessibilityRole = 'button',
    disabled = false,
    duration = 150,
    accessibilityState
}: ScalePressableProps) => {
    const scale = useSharedValue(1);

    const handlePressIn = () => {
        if (disabled) return;
        scale.value = withTiming(activeScale, {
            duration,
            easing: Easing.out(Easing.quad),
        });
    };

    const handlePressOut = () => {
        if (disabled) return;
        scale.value = withTiming(1, {
            duration,
            easing: Easing.out(Easing.quad),
        });
    };

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: withTiming(disabled ? 0.5 : 1, { duration: 150 }),
    }));

    return (
        <AnimatedPressable
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={disabled ? undefined : onPress}
            style={[style, animatedStyle]}
            accessible={true}
            accessibilityRole={accessibilityRole}
            accessibilityState={{ ...accessibilityState, disabled }}
            accessibilityLabel={accessibilityLabel}
            accessibilityHint={accessibilityHint}
            importantForAccessibility={disabled ? 'no-hide-descendants' : 'yes'}
        >
            {children}
        </AnimatedPressable>
    );
};
