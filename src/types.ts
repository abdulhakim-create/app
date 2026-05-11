export type KostType = "Putra" | "Putri" | "Campur";

export interface Kost {
  id: string;
  name: string;
  location: string;
  price: number;
  type: KostType;
  rating: number;
  images: string[];
  facilities: string[];
  description: string;
  contact: string;
  ownerId: string;
  nearCampus: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "user" | "owner";
}

export interface AuthState {
  user: User | null;
  token: string | null;
}
