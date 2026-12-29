import AppLogo from "@/assets/app-icon-v2.svg";

interface Props {
  scale?: string;
}
function Logo({ scale }: Props) {
  return (
    <div
      className={`${scale === undefined ? "scale-" + scale : ""} flex flex-row gap-2`}
    >
      <img
        alt="isaiah logo"
        className="h-7 w-7 rounded-none object-cover"
        src={AppLogo}
      />
      <p className="text-xl font-geist font-bold">
        Isaiah<span className="text-blue-700">118</span>
      </p>
    </div>
  );
}

export default Logo;
