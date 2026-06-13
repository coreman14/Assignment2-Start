import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { LoadingScreen } from './src/pages/LoadingScreen';
import { ProfileScreen } from './src/pages/ProfileScreen';
import { SignupScreen } from './src/pages/SignupScreen';
import { UserMapScreen } from './src/pages/UserMapScreen';
import { fetchUsers } from './src/services/api';
import type { Region, User } from './src/types';

const STORAGE_KEY = '@devfinder:username';

const INITIAL_REGION: Region = {
  latitude: 37.78725,
  longitude: -122.40745,
  latitudeDelta: 0.13,
  longitudeDelta: 0.08,
};

export default function App() {
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [mapUsers, setMapUsers] = useState<User[]>([]);
  const [signupUsername, setSignupUsername] = useState('');
  const [currentUsername, setCurrentUsername] = useState<string | null>(null);
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [profileUser, setProfileUser] = useState<string | null>(null);
  const [retryUsers, setRetryUsers] = useState<number>(1);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const savedUsername = await AsyncStorage.getItem(STORAGE_KEY);
        if (savedUsername) {
          setCurrentUsername(savedUsername);
        }
      } catch {
        Alert.alert('Error', 'Could not load saved session.');
      } finally {
        setIsLoadingSession(false);
      }
    };

    void bootstrap();
  }, []);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const loadedUsers = await fetchUsers<User[]>();
        setMapUsers(loadedUsers);
      } catch (e) {
        Alert.alert('Backend error', String(e), [{onPress : () => setRetryUsers((a) => a++), text : "Retry"}] );
      } finally {
        setIsLoadingUsers(false);
      }
    };

    void loadUsers();
  }, []);
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const loadedUsers = await fetchUsers<User[]>();
        setMapUsers(loadedUsers);
      } catch(e) {
        Alert.alert('Backend error', String(e), [{onPress : () => setRetryUsers((a) => a + 1), text : "Retry"}]);
      } finally {
        setIsLoadingUsers(false);
      }
    };

    void loadUsers();
  }, [retryUsers]);

  const handleSignup = async () => {
    const normalized = signupUsername.trim().replace(/^@/, '');

    if (!normalized) {
      Alert.alert('Invalid username', 'Please enter a GitHub username.');
      return;
    }

    setIsSigningUp(true);
    try {
      const response = await fetch(`https://api.github.com/users/${normalized}`);

      if (!response.ok) {
        Alert.alert('Invalid username', 'There is no such username on GitHub.');
        return;
      }

      await AsyncStorage.setItem(STORAGE_KEY, normalized);
      setCurrentUsername(normalized);
      setSignupUsername('');
    } catch {
      Alert.alert('Connection error', 'Unable to validate username right now.');
    } finally {
      setIsSigningUp(false);
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setCurrentUsername(null);
      setProfileUser(null);
    } catch {
      Alert.alert('Error', 'Could not clear session.');
    }
  };

  if (isLoadingSession) {
    return <LoadingScreen />;
  }

  if (!currentUsername) {
    return (
        <SignupScreen
          signupUsername={signupUsername}
          setSignupUsername={setSignupUsername}
          isSigningUp={isSigningUp}
          onSignup={() => {
            void handleSignup();
          }}
          initialRegion={INITIAL_REGION}
        />
    );
  }

  if (profileUser) {
    return (
        <ProfileScreen profileUser={profileUser} onBack={() => setProfileUser(null)} />
    );
  }

  if (isLoadingUsers) {
    return <LoadingScreen />;
  }

  return (
      <UserMapScreen
        users={mapUsers}
        initialRegion={INITIAL_REGION}
        onOpenProfile={setProfileUser}
        onLogout={() => {
          void handleLogout();
        }}
      />
  );
}
