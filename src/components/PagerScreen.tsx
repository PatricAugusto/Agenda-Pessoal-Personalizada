import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  BackHandler,
  ScrollView,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { appPages, PagerContext, type AppPage } from '../providers/PagerProvider';
import { styles } from '../styles/pager.styles';
import { CalendarScreen } from './CalendarScreen';
import { ScreenCanvas } from './ui/ScreenCanvas';
import { InsightsScreen } from './InsightsScreen';
import { PagerIndicator } from './PagerIndicator';
import { PomodoroScreen } from './PomodoroScreen';
import { TodoScreen } from './TodoScreen';
import { WelcomeScreen } from './WelcomeScreen';

const pageComponents: Record<AppPage, () => React.JSX.Element> = {
  home: WelcomeScreen,
  calendar: CalendarScreen,
  pomodoro: PomodoroScreen,
  todo: TodoScreen,
  insights: InsightsScreen,
};

export function PagerScreen() {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const window = useWindowDimensions();
  const [layoutWidth, setLayoutWidth] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const width = layoutWidth ?? window.width;

  const goToPage = useCallback(
    (page: AppPage) => {
      const index = appPages.findIndex((item) => item.id === page);
      activeIndexRef.current = index;
      setActiveIndex(index);
      scrollRef.current?.scrollTo({ x: index * width, animated: true });
    },
    [width],
  );
  const pager = useMemo(() => ({ goToPage }), [goToPage]);

  // Mantém a página atual alinhada quando a largura muda.
  useEffect(() => {
    scrollRef.current?.scrollTo({
      x: activeIndexRef.current * width,
      animated: false,
    });
  }, [width]);

  // No Android, "voltar" retorna ao Início antes de sair do app.
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          if (activeIndexRef.current === 0) {
            return false;
          }
          goToPage('home');
          return true;
        },
      );
      return () => subscription.remove();
    }, [goToPage]),
  );

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    if (index >= 0 && index < appPages.length) {
      activeIndexRef.current = index;
      setActiveIndex(index);
    }
  }

  return (
    <PagerContext.Provider value={pager}>
      <ScreenCanvas dimmed={appPages[activeIndex].id !== 'home'}>
        <SafeAreaView edges={['top', 'bottom']} style={styles.container}>
          <PagerIndicator
            activePage={appPages[activeIndex].id}
            onSelectPage={goToPage}
          />
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
            onLayout={(event) =>
              setLayoutWidth(event.nativeEvent.layout.width)
            }
            onScroll={handleScroll}
            scrollEventThrottle={16}
            showsHorizontalScrollIndicator={false}
          >
            {appPages.map((page, index) => {
              const Page = pageComponents[page.id];
              const isHidden = index !== activeIndex;

              return (
                <View
                  key={page.id}
                  accessibilityElementsHidden={isHidden}
                  importantForAccessibility={
                    isHidden ? 'no-hide-descendants' : 'auto'
                  }
                  style={{ width }}
                >
                  <Page />
                </View>
              );
            })}
          </ScrollView>
        </SafeAreaView>
      </ScreenCanvas>
    </PagerContext.Provider>
  );
}
