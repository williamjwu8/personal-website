import { Status } from "./status";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { Mail } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

const linkedin = "https://www.linkedin.com/in/williamjwu8";
const email = "mailto:williamjwu8@gmail.com";
const links = [
  { label: "LinkedIn", href: linkedin, Icon: FaLinkedin },
  { label: "GitHub", href: "https://github.com/williamjwu8", Icon: FaGithub },
  { label: "Chess.com", href: "https://www.chess.com/member/bluewoods" },
  { label: "Email", href: email, Icon: Mail },
];
const textLink = "text-accent underline underline-offset-[.2em]";

export default function Home() {
  return (
    <div className="mx-auto max-w-[58rem] px-[clamp(1.25rem,5vw,4rem)]">
      <header className="flex items-center justify-between border-b border-line py-[1.4rem]">
        <a href="#top" aria-label="william wu, top of page" className="font-serif text-[1.65rem] italic hover:underline">
          ww.
        </a>
        <ThemeToggle />
      </header>
      <main>
        <div className="pt-[clamp(4rem,10vw,7rem)] pb-12 text-center text-balance max-[620px]:pb-10">
          <h1 className="mb-4 font-serif text-[clamp(2.5rem,11vw,6.8rem)] leading-none tracking-[-0.075em]">
            hey, i'm william
          </h1>
          <p className="text-muted">electrical engineering &amp; computer science @ uc berkeley</p>
          <nav aria-label="Contact and profiles" className="mt-4 flex justify-center gap-1">
            {links.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                title={label}
                className="grid size-11 place-items-center rounded-full text-muted hover:text-ink motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"
              >
                {Icon ? (
                  <Icon size={21} aria-hidden="true" />
                ) : (
                  <span
                    aria-hidden="true"
                    className="size-[23px] bg-current"
                    style={{ mask: "url(/chess.ico) center / contain no-repeat" }}
                  />
                )}
              </a>
            ))}
          </nav>
        </div>
        <section id="bio" className="mx-auto max-w-xl border-t border-line pt-8 pb-8">
          <h2 className="font-serif text-[1.55rem] tracking-[-0.04em]">bio</h2>
          <div className="mt-[.65rem] space-y-[.65rem] leading-7 text-muted">
            <p>
              i'm an undergrad @ uc berkeley studying electrical engineering &amp; computer science.
              in my free time, i love to play chess, run, and watch cdramas.
            </p>
            <p>
              i'm currently on course staff for{" "}
              <a className={textLink} href="https://cs170.org/">cs 170</a>.
              this upcoming summer, i'll be a quantitative trader intern at optiver.
              i spent the past two summers as a software development engineer intern at
              amazon on their business data technologies team.
            </p>
            <p>feel free to reach out via email or connect on linkedin :)</p>
          </div>
        </section>
        <Status />
      </main>
    </div>
  );
}
