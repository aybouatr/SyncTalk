import Navbar from "../components/Navbar";
import RecentPartnersView from "../components/RecentPartnerView";

export default function RecentPartners() {
    return (
        <div className="min-h-screen bg-white text-slate-900">
            <Navbar />
            <RecentPartnersView />
        </div>
    );
}