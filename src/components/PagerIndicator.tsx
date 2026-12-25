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
  return (
    <View style={styles.indicator}>
      <Text style={styles.pageName}>
        {appPages.find((page) => page.id === activePage)?.label}
      </Text>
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
