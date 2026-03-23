export interface Post {
  id: string;
  uid: string;
  username: string;
  avatar: string;
  imageUrl: string;
  description: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  likes: number;
  likedBy: string[];
  comments: Comment[];
  timestamp: number;
}

export interface Comment {
  id: string;
  username: string;
  text: string;
  timestamp: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  createdAt: number;
  points: number;
  ad?: string;
  soyad?: string;
}

export enum ViewType {
  ICMAL = 'İcmal',
  SUNI_INTELLEKT = 'Süni İntellekt',
  PROFIL = 'Profil',
  HAQQIMIZDA = 'Haqqımızda'
}

export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9' | '2:3' | '3:2' | '21:9';