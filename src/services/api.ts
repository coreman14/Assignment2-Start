import type { User } from '../types';

const API_BASE_URL = 'http://192.168.50.178:3333';

export async function fetchUsers<T>() {
  const response = await fetch(`${API_BASE_URL}/users`);

  if (!response.ok) {
    console.log(response)
    throw new Error(`Failed to fetch users: ${response.status}`);
  }

  return (await response.json()) as T;
}

export type CreateUserPayload = Omit<User, 'id'>;

export async function registerUser(payload: CreateUserPayload) {
  const response = await fetch(`${API_BASE_URL}/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Failed to register user: ${response.status}`);
  }

  return (await response.json()) as User;
}
