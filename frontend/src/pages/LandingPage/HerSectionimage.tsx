import heroImage from "../../../public/HeroSection.png";

export default function HerSectionimage() {
  return (
    <div className="mx-auto flex w-full max-w-xl items-center justify-center md:ml-auto md:mr-0">
      <img
        src={heroImage}
        alt="SyncTalk video call on a laptop and a phone"
        className="h-auto w-full object-contain"
      />
    </div>
  );
}