import type { AddressInput, UpdateProfileInput } from "@school/shared";
import { ApiClient } from "#client/api-client";

export interface ProfileDto {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: "USER" | "ADMIN";
  createdAt: string;
}

export interface AddressDto extends AddressInput {
  id: string;
}

export const getMe = (api: ApiClient) => api.get<ProfileDto>("/users/me");

export const updateMe = (api: ApiClient, input: Partial<UpdateProfileInput>) => api.patch<ProfileDto>("/users/me", input);

export const listAddresses = (api: ApiClient) => api.get<AddressDto[]>("/users/me/addresses");

export const createAddress = (api: ApiClient, input: AddressInput) => api.post<AddressDto>("/users/me/addresses", input);
