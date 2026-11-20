import { useState } from "react";
import HeroSection from "./HeroSection";
import Explore from "./Explore";
import AudioCheck from "./AudioCheck";
import Faq from "./Faq";
import Footer from "./Footer";
import { LegalModal, type LegalPage } from "../PrivacyPolicy/PrivacyPolicy";
import Guidance from "./Guidance";

function LandingPage() {
    const [legalPage, setLegalPage] = useState<LegalPage | null>(null);

    return (
        <>
            <HeroSection />
            <Explore />
            <AudioCheck />
            <Faq />
            <Guidance />   
            <Footer onOpenLegal={setLegalPage} />
            {legalPage && <LegalModal page={legalPage} onClose={() => setLegalPage(null)} />}
        </>
    );
}
export default LandingPage;