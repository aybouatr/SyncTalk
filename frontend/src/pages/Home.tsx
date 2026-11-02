import HomeDashboardView from '../components/HomeDashboardView'
import Loading from '../components/LoadingData'
import { useRecentPartner } from '../services/user-partners.API'
import { useUserData } from '../services/student.Api'
import Navbar from '../components/Navbar'
import { LoadingError } from '../components/LoadingError'


export default function Home() {
    const { data: user, isLoading: isUserLoading, error : userError } = useUserData()
    const { data: partners, isLoading: isPartnersLoading, error : partnersError } = useRecentPartner(1)

    if (isUserLoading || isPartnersLoading) return <Loading message="Loading user data..." />

    if (userError || !user) {
        return <LoadingError message="Failed to load user data. Please try again later." />
    }
    if (partnersError) {
        return <LoadingError message="Failed to load partner data. Please try again later." />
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