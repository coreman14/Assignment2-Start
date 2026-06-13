import { KeyboardAvoidingView, Platform, Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MapWebView } from './MapWebView';
import type { MapMarker, Region } from '../types';
import { StatusBar } from 'expo-status-bar';

type SignupScreenProps = {
  signupUsername: string;
  setSignupUsername: (value: string) => void;
  isSigningUp: boolean;
  onSignup: () => void;
  initialRegion: Region;
};

export function SignupScreen({
  signupUsername,
  setSignupUsername,
  isSigningUp,
  onSignup,
  initialRegion,
}: SignupScreenProps) {
  const markers: MapMarker[] = [
    {
      latitude: initialRegion.latitude,
      longitude: initialRegion.longitude,
      title: 'DevFinder',
      subtitle: 'Welcome point',
    },
  ];

  return (<>
    <StatusBar style="light" />
    <View style={styles.container}>
      <MapWebView markers={markers} center={initialRegion} />

      <SafeAreaView pointerEvents="box-none" style={styles.signupOverlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.signupCard}>
          <Text style={styles.signupTitle}>Welcome to the community</Text>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            editable={!isSigningUp}
            onChangeText={setSignupUsername}
            placeholder="Insert your GitHub username"
            placeholderTextColor="#8B95B2"
            style={styles.input}
            value={signupUsername}
          />
          <Pressable
            disabled={isSigningUp}
            onPress={onSignup}
            style={({ pressed }) => [
              styles.signupButton,
              pressed && !isSigningUp && styles.buttonPressed,
              isSigningUp && styles.buttonDisabled,
            ]}
          >
            <Text style={styles.signupButtonText}>{isSigningUp ? 'Checking...' : 'Sign Up'}</Text>
          </Pressable>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  signupOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 16,
  },
  signupCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 8,
    padding: 12,
  },
  signupTitle: {
    color: '#15203B',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#F5F7FE',
    borderColor: '#D2D9EF',
    borderRadius: 4,
    borderWidth: 1,
    color: '#15203B',
    fontSize: 15,
    marginBottom: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  signupButton: {
    alignItems: 'center',
    backgroundColor: '#0B2A80',
    borderRadius: 4,
    paddingVertical: 12,
  },
  signupButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});