/** Condensada pesada para títulos e números; monoespaçada para todo o resto. */
export const fonts = {
  display: 'BigShouldersDisplay_800ExtraBold',
  mono: 'IBMPlexMono_400Regular',
  monoBold: 'IBMPlexMono_600SemiBold',
};

/** Arquivos carregados na raiz do app; só os pesos usados entram no pacote. */
export const fontAssets = {
  [fonts.display]: require('@expo-google-fonts/big-shoulders-display/BigShouldersDisplay_800ExtraBold.ttf'),
  [fonts.mono]: require('@expo-google-fonts/ibm-plex-mono/400Regular/IBMPlexMono_400Regular.ttf'),
  [fonts.monoBold]: require('@expo-google-fonts/ibm-plex-mono/600SemiBold/IBMPlexMono_600SemiBold.ttf'),
};
