const API_BASE_URL = '192.168.50.178:3333';



export async function fetchUsers<T>() {
  const response = await fetch(`http://${API_BASE_URL}/users`);

  if (!response.ok) {
    console.log(response)
    throw new Error(`Failed to fetch users: ${response.status}`);
  }

  return (await response.json()) as T;
}
