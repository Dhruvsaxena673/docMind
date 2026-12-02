import { api } from "./axios";
import type { ApiResponse, User } from "../types";

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  fullName: string;
  username: string;
  email: string;
  password: string;
}

export const registerRequest = async (data: RegisterInput): Promise<User> => {
  const res = await api.post<ApiResponse<User>>("/users/register", data);
  return res.data.data;
};

export const loginRequest = async (data: LoginInput): Promise<User> => {
  const res = await api.post<ApiResponse<{ user: User }>>("/users/login", data);
  return res.data.data.user;
};

export const logoutRequest = async (): Promise<void> => {
  await api.post("/users/logout");
};

export const getCurrentUserRequest = async (): Promise<User> => {
  const res = await api.get<ApiResponse<User>>("/users/current-user");
  return res.data.data;
};