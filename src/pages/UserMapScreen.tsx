import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { MapWebView } from './MapWebView';
import type { Region, User } from '../types';

type UserMapScreenProps = {
  users: User[];
  initialRegion: Region;
  onLogout: () => void;
  onOpenProfile: (login: string) => void;
};

export function UserMapScreen({ users, initialRegion, onLogout, onOpenProfile }: UserMapScreenProps) {
  const [showGoogleMaps, setShowGoogleMaps] = useState(false);
  const [isGoogleMapLoaded, setIsGoogleMapLoaded] = useState(false);
  const [googleMapFailed, setGoogleMapFailed] = useState(false);
  const [useEffectCalled, setUseEffectedCalled] = useState(false);

  useEffect(() => {
    
    if (!showGoogleMaps) {
      setIsGoogleMapLoaded(false);
      setGoogleMapFailed(false);
      return;
    }

    if (isGoogleMapLoaded) {
      return;
    }

    const timeout = setTimeout(() => {
      if (!isGoogleMapLoaded) {
        setUseEffectedCalled(true)
        
        setGoogleMapFailed(true);
      }
    }, 4000);
    
    return () => {
      clearTimeout(timeout);
    };
  }, [showGoogleMaps, isGoogleMapLoaded]);

  const mapMarkers = useMemo(
    () =>
      users.map((user) => ({
        latitude: user.coordinates.latitude,
        longitude: user.coordinates.longitude,
        title: user.name ?? user.login,
        subtitle: user.company ?? user.login,
        login: user.login,
      })),
    [users]
  );

  const renderUserListFallback = () => (
    <View style={styles.listContainer}>
      <Text style={styles.listTitle}>Google Maps did not load.</Text>
      <Text style={styles.listSubtitle}>Showing users as a simple list.</Text>
      <FlatList
        data={users}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Pressable onPress={() => onOpenProfile(item.login)} style={styles.userRow}>
            <Text style={styles.userName}>{item.name ?? item.login}</Text>
            <Text style={styles.userMeta}>{item.company ?? item.login}</Text>
          </Pressable>
        )}
      />
    </View>
  );

  return (
    <>
      <StatusBar style="light" />
      <View style={styles.container}>
        {!showGoogleMaps && (
          <MapWebView markers={mapMarkers} center={initialRegion} onMarkerPress={onOpenProfile} />
        )}

        {showGoogleMaps && !googleMapFailed && (
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            initialRegion={initialRegion}
            onMapReady={() => setIsGoogleMapLoaded(true)}
            
          >
            {users.map((user) => (
              <Marker
                key={user.id}
                coordinate={user.coordinates}
                title={user.name ?? user.login}
                description={user.company ?? user.login}
                onPress={() => onOpenProfile(user.login)}
              />
            ))}
          </MapView>
        )}

        {showGoogleMaps && googleMapFailed && renderUserListFallback()}

        <SafeAreaView pointerEvents="box-none" style={styles.mapOverlay}>
          <View style={styles.topBar}>
            <Pressable
              onPress={() => {
                setShowGoogleMaps((prev) => !prev);

                if (showGoogleMaps) {
                  setIsGoogleMapLoaded(false);
                  setGoogleMapFailed(false);
                }
              }}
              style={styles.switchButton}
            >
              <Text style={[styles.switchText, useEffectCalled ? styles.failedLoad : null]}>{showGoogleMaps ? 'OpenStreetMap' : 'Google Maps'}</Text>
            </Pressable>

            <Pressable onPress={onLogout} style={[styles.logoutButton]}>
              <Text style={[styles.logoutText, useEffectCalled ? styles.failedLoad : null]}>Logout</Text>
            </Pressable>
          </View>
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
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  mapOverlay: {
    left: 0,
    pointerEvents: 'box-none',
    position: 'absolute',
    right: 0,
    top: 0,
  },
  topBar: {
    alignItems: 'flex-end',
    gap: 8,
    padding: 12,
    paddingTop: 40,
  },
  switchButton: {
    backgroundColor: '#1F4FBD',
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  switchText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  logoutButton: {
    backgroundColor: '#0B2A80',
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  logoutText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  listContainer: {
    flex: 1,
    backgroundColor: '#F5F7FE',
    paddingHorizontal: 16,
    paddingTop: 96,
  },
  listTitle: {
    color: '#15203B',
    fontSize: 18,
    fontWeight: '700',
  },
  listSubtitle: {
    color: '#4A5A7A',
    marginTop: 4,
  },
  listContent: {
    paddingBottom: 20,
    paddingTop: 14,
  },
  userRow: {
    backgroundColor: '#FFFFFF',
    borderColor: '#DCE4F5',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  userName: {
    color: '#15203B',
    fontSize: 15,
    fontWeight: '700',
  },
  userMeta: {
    color: '#5A6785',
    marginTop: 2,
  },
  failedLoad: {
    backgroundColor: '#ff0000'
  }
});