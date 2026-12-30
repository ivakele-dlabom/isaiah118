import Logo from "@/components/Logo";

const navLink =
  "text-white hover:text-[#1a1c1e] transition-colors duration-150";
const type = {
  labelSm: `font-geist-mono text-[11px] leading-[14px] tracking-[0.05em] font-medium`,
  labelMd: `font-geist-mono text-[12px] leading-[16px] tracking-[0.04em] font-medium`,
  bodySm: `font-geist text-[14px] leading-[20px]`,
  bodyMd: `font-geist text-[16px] leading-[24px]`,
  bodyLg: `font-geist text-[18px] leading-[28px] tracking-[-0.005em]`,
  headlineSm: `font-geist text-[20px] leading-[28px] tracking-[-0.015em] font-semibold`,
};
const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Scholars", href: "#scholars" },
];
const footerLinks = [
  ...navLinks,
  { label: "Privacy", href: "#privacy" },
  { label: "Terms", href: "#terms" },
];
function Footer() {
  return (
    <footer className="border-t border-[#c8c5cb] bg-black ">
      <div className="mx-auto flex w-full max-w-7xl flex-col h-16 items-center justify-between gap-6 px-4 py-12 md:flex-row">
        <Logo text="white" scale="100" />

        <div className="flex flex-wrap items-center justify-center gap-6">
          {footerLinks.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className={`${type.labelSm} ${navLink}`}
            >
              {l.label}
            </a>
          ))}
        </div>

        <p className={`${type.bodySm} text-white`}>
          © {new Date().getFullYear()} Isaiah118. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
