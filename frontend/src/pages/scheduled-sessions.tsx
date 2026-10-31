import Navbar from '../components/Navbar';
import ScheduledSessionsView from '../components/ScheduledSessionsView';

export default function Sessions() {
    return (
        <div className="min-h-screen bg-white text-slate-900">
            <Navbar />
            <ScheduledSessionsView />
        </div>
    );
}