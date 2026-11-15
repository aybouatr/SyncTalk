import Here_image from "../../../public/HeroSection.png";

export default function HerSectionimage() {
  return (
    <div className="relative flex items-center justify-center h-[520px] w-full max-w-xl mx-auto lg:ml-auto lg:mr-0 ml-900">
      <img
          className="max-w-full object-contain"
        src={Here_image}
        alt="Here"
      />
    </div>
  );
}