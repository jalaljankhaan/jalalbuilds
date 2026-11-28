"use client";

import { useEffect, useRef, useState } from "react";

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  return { ref, visible };
}

const REASONS = [
  {
    title: "Freedom & Impact",
    description:
      "I wanted the freedom to directly help entrepreneurs and businesses bring their app ideas to life. I thrive on turning complex problems into simple, elegant digital solutions that make a real difference in people's lives.",
  },
  {
    title: "Quality First",
    description:
      "Every line of code is crafted with attention to detail, performance, and user experience in mind.",
  },
  {
    title: "Client Partnership",
    description:
      "I work closely with clients to understand their vision and deliver solutions that exceed expectations.",
  },
] as const;

export function About() {
  const story = useInView();
  const reasons = useInView();

  return (
    <section id="about" className="px-6 py-24 sm:py-32">
      <div
        ref={story.ref}
        className={`mx-auto max-w-5xl text-center transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          story.visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        }`}
      >
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl md:text-5xl">
          This Is My Story.
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-500 sm:text-lg">
          I am a passionate Software Engineer specializing in mobile technologies. My
          journey began with Native Android development, and I have since expanded my
          expertise to include Flutter for cross-platform solutions. I believe in writing
          clean, maintainable code and creating apps that provide real value to users.
        </p>
      </div>

      <div
        ref={reasons.ref}
        className={`mx-auto mt-20 max-w-5xl transition-all duration-700 delay-150 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          reasons.visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        }`}
      >
        <h3 className="text-center font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Why I Freelance
        </h3>

        <div className="mt-10 flex flex-col gap-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 sm:p-8">
            <h4 className="text-lg font-semibold text-slate-900">{REASONS[0].title}</h4>
            <p className="mt-2 text-sm leading-relaxed text-slate-500 sm:text-base">
              {REASONS[0].description}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {REASONS.slice(1).map((reason) => (
              <div
                key={reason.title}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 sm:p-8"
              >
                <h4 className="text-lg font-semibold text-slate-900">{reason.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{reason.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
