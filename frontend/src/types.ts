export type Note = {
  id: number;
  content: string;
};

export type AuthState = {
  authenticated: boolean;
  username?: string;
};
