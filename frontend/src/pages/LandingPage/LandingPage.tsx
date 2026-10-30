import Navbar from "../../components/Navbar/LandingPageNavbar";
import HeroSection from "./HeroSection";
import Explore from "./Explore";
import AudioCheck from "./AudioCheck";
import Leaderboard from "./Leaderboard";
import Faq from "./Faq";
import ClallToAction from "./CallToAction";
import Footer from "./Footer";
// import Developer from "./developrs";

function LandingPage() {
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
export default LandingPage;