import ZoomableImage from "@/components/ZoomableImage";
import PageHeader from "@/components/PageHeader";
import LeadersSection from "@/components/LeadersSection";
import CtaBanner from "@/components/CtaBanner";
import { CheckCircle2 } from "lucide-react";
import GuidanceSection from "@/components/Guidance";
import { getT } from "@/lib/i18n-server";

export const metadata = {
  title: "Bharatiya Avijit Aawaz Party (BAAP Party) – About Us",
  description:
    "Bharatiya Avijit Aawaz Party (BAAP), its vision, mission, core values, leadership and commitment to public service and nation-building.",
  keywords: [
    "Bharatiya Avijit Aawaz Party",
    "BAAP Party",
    "About BAAP Party",
    "Bharatiya Avijit Aawaz Party About Us",
    "BAAP Party Vision and Mission",
    "BAAP Party Core Values",
    "BAAP Political Party India",
    "BAAP Party Leadership",
    "BAAP Party Objectives",
    "Avijit Aawaz Party India",
  ],
  alternates: { canonical: "/about" },
};

const coreValues = [/* ...same... */];
const visionPoints = [/* ...same... */];
const missionPoints = [/* ...same... */];

// Reusable Heading component — har jagah same underline style
function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display text-xl font-extrabold leading-snug text-ink break-words sm:text-3xl md:text-4xl">
      <span className="relative inline-block pb-2 after:absolute after:bottom-0 after:left-0 after:h-1 after:w-full after:rounded-full after:bg-banyan">
        {children}
      </span>
    </h2>
  );
}

export default async function AboutPage() {
  const { t } = await getT();
  return (
    <>
      <PageHeader
        eyebrow={t("Know Us")}
        title={t("Bharatiya Avijit Aawaz Party")}
        crumb={t("About Us")}
      />

      <section id="party" className="scroll-mt-28 bg-ivory py-10 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* ROW 1 */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-16 xl:gap-20">
            <div className="relative w-full">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border-4 border-white shadow-card-hover sm:rounded-[2rem] sm:border-8">
                <ZoomableImage src="/placeholders/landscape.svg" alt={t("Party workers at a village meeting")} fill className="object-cover" />
              </div>
            </div>

            <div className="flex flex-col justify-center">
              <SectionHeading>{t("Why Bharatiya Avijit Aawaz Party?")}</SectionHeading>

              <div className="mb-5 sm:mb-7" />

              <div className="space-y-4 text-sm leading-relaxed text-ink-soft sm:text-base">
                <p>
                  {t("India is a great democratic nation. Our country has made progress in science, technology, education, economy, and various other fields. However, even today, the common citizen faces basic challenges like")}{" "}
                  <b className="text-ink">{t("safety, health, employment, education, justice, and social dignity.")}</b>
                </p>
                <p>{t("We believe that until these problems are solved on a priority basis, the journey of development will remain incomplete.")}</p>
                <p>
                  {t("With this thought, the")} <b className="text-ink">{t("Bharatiya Avijit Aawaz Party (BAAP)")}</b>{" "}
                  {t("presents its thoughts and proposals to the country through 18 important internal chapters.")}
                </p>
                <p>
                  {t("Our effort is to elevate politics above personal ambition and connect it with")}{" "}
                  <b className="text-ink">{t("public service, merit, accountability, and nation-building.")}</b>
                </p>
              </div>

              <div className="mt-6 rounded-xl border-l-4 border-saffron bg-gray-50/80 p-4 sm:mt-8 sm:p-5">
                <p className="text-sm font-medium italic leading-relaxed text-ink sm:text-base">
                  "{t("Our path will be the path of the Constitution. The public will be our strength, and our foundation will be education, organization, law, and truth.")}"
                </p>
              </div>
            </div>
          </div>

          {/* ROW 2 */}
          <div className="mt-14 grid grid-cols-1 items-center gap-8 sm:mt-24 lg:grid-cols-2 lg:gap-16 xl:gap-20">
            <div className="order-2 flex flex-col justify-center lg:order-1">
              <SectionHeading>{t("Our Core Values")}</SectionHeading>
              <div className="mb-5 sm:mb-7" />
              <p className="mb-6 text-sm leading-relaxed text-ink-soft sm:text-base">
                {t("BAAP Party believes in honesty, equality, transparency, constitutional values and responsible governance. Our mission is to develop capable leadership and build an organization that listens to people and works towards meaningful solutions.")}
              </p>
              <ul className="space-y-3 sm:space-y-4">
                {coreValues.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm leading-relaxed text-ink-soft sm:text-base">
                    <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-banyan" />
                    <span>{t(point)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="order-1 w-full lg:order-2">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border-4 border-white shadow-card-hover sm:rounded-[2rem] sm:border-8">
                <ZoomableImage src="/placeholders/landscape.svg" alt={t("Community participation")} fill className="object-cover" />
              </div>
            </div>
          </div>

          {/* ROW 3 */}
          <div className="mt-14 grid grid-cols-1 items-start gap-8 sm:mt-24 lg:grid-cols-2 lg:gap-16 xl:gap-20">
            <div className="w-full lg:sticky lg:top-28">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border-4 border-white shadow-card-hover sm:rounded-[2rem] sm:border-8">
                <ZoomableImage src="/placeholders/landscape.svg" alt={t("Vision for a better India")} fill className="object-cover" />
              </div>
            </div>

            <div>
              <SectionHeading>{t("Our Vision")}</SectionHeading>
              <div className="mb-5 sm:mb-7" />
              <p className="mb-3 text-base font-bold text-ink sm:text-lg">{t("18 Commitments for a Better Future")}</p>
              <p className="mb-6 text-sm leading-relaxed text-ink-soft sm:text-base">{t("We want an India:")}</p>
              <ul className="space-y-3 text-sm leading-relaxed text-ink-soft sm:space-y-4 sm:text-base">
                {visionPoints.map((point, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-banyan/10 text-xs font-bold text-banyan sm:h-7 sm:w-7">
                      {index + 1}
                    </span>
                    <span className="pt-0.5">{t(point)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 rounded-xl border-l-4 border-saffron bg-saffron/10 p-4 sm:p-6">
                <p className="text-sm font-bold leading-relaxed text-ink sm:text-base">
                  {t("Our goal is not just a developed India, but a")}{" "}
                  <span className="text-saffron">{t("Secure, Prosperous, Just, and Dignified India.")}</span>
                </p>
              </div>
            </div>
          </div>

          {/* ROW 4 */}
          <div className="mt-14 grid grid-cols-1 items-center gap-8 sm:mt-24 lg:grid-cols-2 lg:gap-16 xl:gap-20">
            <div className="order-2 flex flex-col justify-center lg:order-1">
              <SectionHeading>{t("Our Mission")}</SectionHeading>
              <div className="mb-5 sm:mb-7" />
              <div className="space-y-4 text-sm leading-relaxed text-ink-soft sm:text-base">
                <p>{t("The mission of Bharatiya Avijit Aawaz Party (BAAP Party) is to work towards building a secure, prosperous, educated, self-reliant and just India where every citizen has equal rights, opportunities and dignity.")}</p>
                <p>{t("To achieve this, we want to move forward in five major ways:")}</p>
              </div>
              <div className="mt-6 space-y-5 sm:mt-8 sm:space-y-6">
                {missionPoints.map((item, index) => (
                  <div key={index} className="flex items-start gap-3 sm:gap-4">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-banyan text-xs font-bold text-white shadow-sm sm:h-8 sm:w-8 sm:text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-ink sm:text-base">{t(item.title)}</h4>
                      <p className="mt-1 text-sm leading-relaxed text-ink-soft">{t(item.desc)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="order-1 w-full lg:order-2">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border-4 border-white shadow-card-hover sm:rounded-[2rem] sm:border-8">
                <ZoomableImage src="/placeholders/landscape.svg" alt={t("Mission and Organization Building")} fill className="object-cover" />
              </div>
            </div>
          </div>

        </div>
      </section>

      <LeadersSection />
      <GuidanceSection />
      <CtaBanner />
    </>
  );
}