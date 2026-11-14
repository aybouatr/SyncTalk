export async function checkEmail(email: string): Promise<boolean> {
    const res = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
    });

    if (!res.ok) {
        throw new Error("Failed to check email");
    }

    const data = await res.json();
    return data.exists;
}