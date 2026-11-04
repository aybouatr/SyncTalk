import { useState } from "react";
import Navbar from "../../components/Navbar/LandingPageNavbar";
import HeroSection from "./HeroSection";
import Explore from "./Explore";
import AudioCheck from "./AudioCheck";
import Leaderboard from "./Leaderboard";
import Faq from "./Faq";
import ClallToAction from "./CallToAction";
import Footer from "./Footer";
import { LegalModal, type LegalPage } from "../PrivacyPolicy/PrivacyPolicy";
// import Developer from "./developrs";

function LandingPage() {
    const [legalPage, setLegalPage] = useState<LegalPage | null>(null);

    return (
        <>
            <Navbar />
            <HeroSection />
            <Explore />
            <AudioCheck />
            <Leaderboard />
            <Faq />
            <ClallToAction />
            <Footer onOpenLegal={setLegalPage} />
            {legalPage && <LegalModal page={legalPage} onClose={() => setLegalPage(null)} />}
        </>
    );
}
export default LandingPage;