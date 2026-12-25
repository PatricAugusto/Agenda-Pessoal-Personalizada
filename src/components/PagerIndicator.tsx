import { Pressable, Text, View } from 'react-native';
import { appPages, type AppPage } from '../providers/PagerProvider';
import { styles } from '../styles/pager.styles';

export function PagerIndicator({
  activePage,
  onSelectPage,
}: {
  activePage: AppPage;
  onSelectPage: (page: AppPage) => void;
}) {
  const activeIndex = appPages.findIndex((page) => page.id === activePage);

  return (
    <View style={styles.indicator}>
      <View style={styles.heading}>
        <Text style={styles.pageNumber}>/0{activeIndex + 1}</Text>
        <Text numberOfLines={1} style={styles.pageName}>
          {appPages[activeIndex]?.label}
        </Text>
      </View>
      <View style={styles.dots}>
        {appPages.map((page) => (
          <Pressable
            key={page.id}
            accessibilityRole="button"
            accessibilityLabel={page.label}
            accessibilityState={{ selected: page.id === activePage }}
            onPress={() => onSelectPage(page.id)}
            style={styles.dotButton}
          >
            <View
              style={[styles.dot, page.id === activePage && styles.activeDot]}
            />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
