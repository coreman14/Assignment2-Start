import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { LoadingScreen } from './src/pages/LoadingScreen';
import { ProfileScreen } from './src/pages/ProfileScreen';
import { SignupScreen } from './src/pages/SignupScreen';
import { UserMapScreen } from './src/pages/UserMapScreen';
import { fetchUsers, registerUser } from './src/services/api';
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
  const [retryUsers, setRetryUsers] = useState<number>(0);
  const [mapRegion, setMapRegion] = useState<Region>(INITIAL_REGION);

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
      setIsLoadingUsers(true);
      try {
        const loadedUsers = await fetchUsers<User[]>();
        setMapUsers(loadedUsers);
      } catch (e) {
        Alert.alert('Backend error', String(e), [
          { text: 'Retry', onPress: () => setRetryUsers((a) => a + 1) },
        ]);
      } finally {
        setIsLoadingUsers(false);
      }
    };

    void loadUsers();
  }, [retryUsers]);

  useEffect(() => {
    let isMounted = true;

    const loadLocation = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== Location.PermissionStatus.GRANTED) {
          return;
        }

        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Highest,
        });

        if (!isMounted) {
          return;
        }

        setMapRegion((prev) => ({
          ...prev,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }));
      } catch (error) {
        console.warn('Unable to read GPS location', error);
      }
    };

    void loadLocation();

    return () => {
      isMounted = false;
    };
  }, []);

  const resolveCoordinates = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== Location.PermissionStatus.GRANTED) {
      throw new Error('Location permission denied');
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Highest,
    });

    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    };
  };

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

      const githubProfile = await response.json();
      const coordinates = await resolveCoordinates();

      await registerUser({
        login: normalized,
        avatar_url: githubProfile.avatar_url,
        name: githubProfile.name,
        company: githubProfile.company,
        coordinates,
        
      });

      setMapRegion((prev) => ({
        ...prev,
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
      }));

      await AsyncStorage.setItem(STORAGE_KEY, normalized);
      setCurrentUsername(normalized);
      setSignupUsername('');
      setRetryUsers((prev) => prev + 1);
    } catch (error) {
      if (error instanceof Error && error.message === 'Location permission denied') {
        Alert.alert('Location required', 'Please allow GPS access to register.');
      } else if (error instanceof Error) {
        Alert.alert('Registration error', error.message);
      } else {
        Alert.alert('Registration error', 'Unable to register right now.');
      }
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
          initialRegion={mapRegion}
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
        initialRegion={mapRegion}
        onOpenProfile={setProfileUser}
        onLogout={() => {
          void handleLogout();
        }}
      />
  );
}
