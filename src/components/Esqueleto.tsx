import { View } from 'react-native';

export function Esqueleto({ linhas = 4 }: { linhas?: number }) {
  return (
    <View accessible accessibilityLabel="Carregando" className="pt-2">
      {Array.from({ length: linhas }).map((_, i) => (
        <View key={i} className="mx-4 mb-2.5 h-[76px] animate-pulse rounded-[14px] bg-border" />
      ))}
    </View>
  );
}