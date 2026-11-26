export interface UserRequestDTO {
  name?: string;
  email: string;
  password?: string;
}

export interface UserResponseDTO {
  id: number;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

export interface AuthState {
  token: string | null;
  user: UserResponseDTO | null;
  isAuthenticated: boolean;
}
