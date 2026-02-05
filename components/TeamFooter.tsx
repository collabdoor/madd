"use client";

export default function TeamFooter() {
  const team = [
    {
      name: "Navneet Sharma",
      role: "Backend + ML",
      linkedin: "https://www.linkedin.com/in/nav9v",
      portfolio: "http://nav9v.github.io/",
    },
    {
      name: "Priyam Srivastava",
      role: "AI + Research",
      linkedin: "https://www.linkedin.com/in/priyam-sri-631878253/",
      portfolio: "https://priyamsri.vercel.app/",
    },
    {
      name: "Nikita Kumari",
      role: "Frontend + API",
      linkedin: "https://www.linkedin.com/in/iamnikitaa/",
      portfolio: "https://iamnikitaa.github.io/",
    },
  ];

  return (
    <div className="mt-6 sm:mt-12 pt-4 sm:pt-8 border-t-2 border-pixel-dark">
      <h3 className="text-xs sm:text-sm font-pixel mb-4 sm:mb-6 text-center text-pixel-dark">
        DEVELOPMENT_TEAM
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
        {team.map((member) => (
          <div
            key={member.name}
            className="bg-pixel-white border-2 border-pixel-dark p-3 sm:p-4"
            style={{ boxShadow: "3px 3px 0px #212121" }}
          >
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="flex-1 min-w-0">
                <div className="font-mono text-xs sm:text-sm font-bold text-pixel-dark mb-1">
                  {member.name}
                </div>
                <div className="font-mono text-[10px] sm:text-xs text-pixel-dark-green mb-2 sm:mb-3">
                  {member.role}
                </div>
                <div className="flex gap-1.5 sm:gap-2 flex-wrap">
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-1 bg-pixel-cream border border-pixel-dark font-mono text-[10px] text-pixel-dark hover:bg-pixel-light-green transition-colors"
                    title="LinkedIn"
                  >
                    <svg
                      className="w-3 h-3"
                      fill="#212121"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                    LINKEDIN
                  </a>
                  <a
                    href={member.portfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-1 bg-pixel-cream border border-pixel-dark font-mono text-[10px] text-pixel-dark hover:bg-pixel-light-green transition-colors"
                    title="Portfolio"
                  >
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      stroke="#212121"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5a17.92 17.92 0 0 1-8.716-2.247m0 0A8.966 8.966 0 0 1 3 12c0-1.264.26-2.467.732-3.558" />
                    </svg>
                    PORTFOLIO
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
