import HomeDashboardView from '../components/HomeDashboardView'
import Loading from '../components/LoadingData'
import { getRecentPartner } from '../services/StudentPartner.Api'
import { getUserData } from '../services/student.Api'
import Navbar from '../components/Navbar'

export default function Home() {
    const { data: user, isLoading, error } = getUserData()
    const { data: partners } = getRecentPartner(1)

    if (isLoading) return <Loading />
    if (error || !user) {
        return <div className="p-6 text-center text-red-600">Failed to load user profile.</div>
    }

    return (
        <div className="min-h-screen bg-white text-slate-900">
            <Navbar />
            <HomeDashboardView
                user={user}
                partner={partners?.[0]}
            />
        </div>
    )
}