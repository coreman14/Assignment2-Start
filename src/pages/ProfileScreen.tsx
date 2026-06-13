import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet, Text, Pressable, View } from 'react-native';
import { WebView } from 'react-native-webview';

type ProfileScreenProps = {
  profileUser: string;
  onBack: () => void;
};

export function ProfileScreen({ profileUser, onBack }: ProfileScreenProps) {
  return (
    <>
    <StatusBar style="light" />
    <SafeAreaView style={styles.container}>
      <View style={styles.profileHeader}>
        <Pressable onPress={onBack} style={styles.headerButton}>
          <Text style={styles.headerButtonText}>{'<'}</Text>
        </Pressable>
        <Text style={styles.profileHeaderTitle}>GitHub Profile</Text>
        <View style={styles.headerButtonPlaceholder} />
      </View>
      <WebView source={{ uri: `https://github.com/${profileUser}` }} startInLoadingState />
    </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  profileHeader: {
    alignItems: 'center',
    backgroundColor: '#0B2A80',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 10,
    height: 100
  },
  profileHeaderTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  headerButton: {
    alignItems: 'center',
    borderRadius: 4,
    justifyContent: 'center',
    minWidth: 30,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  headerButtonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 100,
  },
  headerButtonPlaceholder: {
    minWidth: 30,
  },
});