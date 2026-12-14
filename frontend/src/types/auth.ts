export interface AuthUser {
  id: string;
  email: string;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}

export interface Credentials {
  email: string;
  password: string;
}