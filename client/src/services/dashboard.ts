export default async function getDashboardData() {
    try {
      const response = await fetch('/api/dashboard');
      const json = await response.json();
      return json;
    } catch (error) {
      return `Failed to load dashboard data: ${error})`;
    }
}