export async function fetchInterests() {
  const res = await fetch("api/Interest/GetAllInterests");
  if (!res.ok) throw new Error(`Server error ${res.status}`);
  return await res.json();
}

