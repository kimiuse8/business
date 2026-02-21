import { Github, Linkedin, Instagram, ExternalLink } from 'lucide-react';

export function Footer() {
  const socialLinks = [
    {
      name: 'GitHub',
      url: 'https://github.com/real-shetty',
      icon: Github,
      color: 'hover:text-white',
    },
    {
      name: 'LinkedIn',
      url: 'https://linkedin.com/in/real-shetty',
      icon: Linkedin,
      color: 'hover:text-blue-400',
    },
    {
      name: 'Instagram',
      url: 'https://instagram.com/real_shetty',
      icon: Instagram,
      color: 'hover:text-pink-400',
    },
    {
      name: 'Portfolio',
      url: 'https://real-shetty.vercel.app',
      icon: ExternalLink,
      color: 'hover:text-emerald-400',
    },
  ];

  return (
    <footer className="border-t border-white/10 bg-black/50 backdrop-blur-sm py-8 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* About Section */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">About This Project</h3>
            <p className="text-white/70 text-sm leading-relaxed">
              Advanced Business Analytics Platform built with React, TypeScript, and modern web technologies.
              Featuring AI-powered insights, interactive dashboards, and professional PPTX report generation.
            </p>
          </div>

          {/* Creator Section */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">Built by Real Shetty</h3>
            <p className="text-white/70 text-sm mb-4">
              Full-Stack Developer | AI & Data Analytics Specialist
            </p>
            <div className="flex gap-4">
              {socialLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <a
                    key={link.name}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`text-white/50 transition-colors ${link.color}`}
                    title={link.name}
                    aria-label={link.name}
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-white/10 pt-6 mt-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-white/60 text-sm">
              © 2025 Real Shetty. All rights reserved.
            </p>
            <div className="flex items-center gap-2 mt-4 md:mt-0">
              <a
                href="https://real-shetty.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:text-emerald-300 text-sm flex items-center gap-1 transition-colors"
              >
                View Full Portfolio
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
