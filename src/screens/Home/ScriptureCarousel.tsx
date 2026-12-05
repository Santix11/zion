import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native'
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler'
import Animated, {
    cancelAnimation,
    type SharedValue,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

import { Text } from '@/components/Text/Text'
import { useThemeMode } from '@/hooks/useThemeMode'
import { fonts } from '@/theme/fonts'

const VERSES = ['galatians', 'firstPeter', 'psalms', 'matthew', 'romans'] as const
const ADVANCE_MS = 5000
const SLIDE_MS = 450
const SWIPE_DISTANCE = 0.2
const SWIPE_VELOCITY = 500

type VerseKey = (typeof VERSES)[number]

const SLIDES: VerseKey[] = [VERSES[VERSES.length - 1], ...VERSES, VERSES[0]]

const slideTo = (page: SharedValue<number>, target: number, onIndex: (index: number) => void) => {
    'worklet'
    page.set(
        withTiming(target, { duration: SLIDE_MS }, (finished) => {
            if (!finished) {
                return
            }
            const real = target > VERSES.length ? 1 : target < 1 ? VERSES.length : target
            page.set(real)
            scheduleOnRN(onIndex, real - 1)
        }),
    )
}

export const ScriptureCarousel = () => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme
    const reduceMotion = useReducedMotion()

    const [width, setWidth] = useState(0)
    const [index, setIndex] = useState(0)
    const [touching, setTouching] = useState(false)

    const page = useSharedValue(1)
    const dragStart = useSharedValue(1)
    const dragged = useSharedValue(false)
    const opacity = useSharedValue(0)

    useEffect(() => {
        if (width === 0 || touching || reduceMotion) {
            return
        }
        const timer = setTimeout(() => slideTo(page, index + 2, setIndex), ADVANCE_MS)
        return () => clearTimeout(timer)
    }, [index, touching, reduceMotion, width, page])

    const pan = usePanGesture({
        activeOffsetX: [-10, 10],
        failOffsetY: [-10, 10],
        onBegin: () => {
            cancelAnimation(page)
            const current = page.get()
            const wrapped =
                current > VERSES.length + 0.5
                    ? current - VERSES.length
                    : current < 0.5
                      ? current + VERSES.length
                      : current
            page.set(wrapped)
            dragStart.set(wrapped)
            dragged.set(false)
            scheduleOnRN(setTouching, true)
        },
        onActivate: () => {
            dragged.set(true)
        },
        onUpdate: (event) => {
            page.set(dragStart.get() - event.translationX / width)
        },
        onDeactivate: (event) => {
            const start = Math.round(dragStart.get())
            const swipedNext = event.translationX < -width * SWIPE_DISTANCE || event.velocityX < -SWIPE_VELOCITY
            const swipedBack = event.translationX > width * SWIPE_DISTANCE || event.velocityX > SWIPE_VELOCITY
            slideTo(page, swipedNext ? start + 1 : swipedBack ? start - 1 : start, setIndex)
        },
        onFinalize: () => {
            if (!dragged.get()) {
                slideTo(page, Math.round(page.get()), setIndex)
            }
            scheduleOnRN(setTouching, false)
        },
    })

    useEffect(() => {
        if (width > 0) {
            opacity.set(withTiming(1, { duration: reduceMotion ? 0 : SLIDE_MS }))
        }
    }, [width, reduceMotion, opacity])

    const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.get() }))

    const rowStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: -page.get() * width }],
    }))

    const measure = (event: LayoutChangeEvent) => {
        const next = Math.round(event.nativeEvent.layout.width)
        if (next !== width) {
            setWidth(next)
            page.set(index + 1)
        }
    }

    return (
        <Animated.View style={[styles.container, fadeStyle]}>
            <GestureDetector gesture={pan}>
                <View style={styles.window} onLayout={measure}>
                    {width > 0 ? (
                        <Animated.View style={[styles.row, { width: width * SLIDES.length }, rowStyle]}>
                            {SLIDES.map((key, slide) => (
                                <View
                                    key={`${key}-${slide}`}
                                    style={[styles.slide, { width }]}
                                    accessible
                                    accessibilityLabel={`${t(`scripture.verses.${key}.text`)} ${t(`scripture.verses.${key}.reference`)}`}
                                    importantForAccessibility={slide === index + 1 ? 'yes' : 'no-hide-descendants'}
                                    accessibilityElementsHidden={slide !== index + 1}
                                >
                                    <Text style={styles.verse}>
                                        {t(`scripture.verses.${key}.text`)}
                                    </Text>
                                    <Text variant="label" tone="muted" style={styles.reference}>
                                        {t(`scripture.verses.${key}.reference`)}
                                    </Text>
                                </View>
                            ))}
                        </Animated.View>
                    ) : null}
                </View>
            </GestureDetector>

            <View style={styles.dots} accessibilityLabel={t('scripture.position', { n: index + 1, total: VERSES.length })}>
                {VERSES.map((key, dot) => (
                    <View
                        key={key}
                        style={[
                            styles.dot,
                            dot === index
                                ? [styles.dotActive, { backgroundColor: colors.primaryButtonBackgroundColor }]
                                : { backgroundColor: `${colors.muted}55` },
                        ]}
                    />
                ))}
            </View>
        </Animated.View>
    )
}

const styles = StyleSheet.create({
    container: { gap: 6 },
    window: { overflow: 'hidden' },
    row: { flexDirection: 'row' },
    slide: { paddingHorizontal: 8, gap: 4, justifyContent: 'flex-end' },
    verse: { fontFamily: fonts.bodyItalic, fontSize: 15, lineHeight: 22, textAlign: 'center' },
    reference: { textAlign: 'center' },
    dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
    dot: { width: 6, height: 6, borderRadius: 3 },
    dotActive: { width: 18 },
})
