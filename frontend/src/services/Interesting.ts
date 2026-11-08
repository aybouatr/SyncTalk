export  const  fetchInterests = async () => {
  const res = await fetch("api/Interest/GetAllInterests");
  if (!res.ok) 
      throw new Error(`Server error ${res.status}`);
  const data = await res.json();
  return data;
}
