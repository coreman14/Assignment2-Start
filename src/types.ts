export type User = {
  id: number;
  login: string;
  avatar_url: string;
  name: string | null;
  company: string | null;
  coordinates: {
    latitude: number;
    longitude: number;
  };
};

export type Region = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
};

export type MapMarker = {
  latitude: number;
  longitude: number;
  title: string;
  subtitle: string;
  login?: string;
};