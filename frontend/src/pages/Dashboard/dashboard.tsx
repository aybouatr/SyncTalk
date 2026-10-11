import Navbar from "../../components/Navbar/Navbar";
import HeroSection from "./HeroSection";
import Explore from "./Explore";
import AudioCheck from "./AudioCheck";
import Leaderboard from "./Leaderboard";
import Faq from "./FAQ";
import ClallToAction from "./CallToAction";
import Footer from "./Footer";


function Dashboard() {
    return (
        <>
            <Navbar />
            <HeroSection />
            <Explore />
            <AudioCheck />
            <Leaderboard />
            <Faq />
            <ClallToAction />
            <Footer /> 
        </>
    );
}
export default Dashboard;