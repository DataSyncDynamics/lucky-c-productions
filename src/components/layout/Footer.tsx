import Link from 'next/link'
import { Instagram, Twitter, Youtube, Music } from 'lucide-react'

const footerLinks = {
  music: [
    { label: 'Beat Vault', href: '/beats' },
    { label: 'Featured Artists', href: '/artists' },
    { label: 'Producers', href: '/artists?type=producer' },
  ],
  services: [
    { label: 'Mixing & Mastering', href: '/services/mixing-mastering' },
    { label: 'Audio Restoration', href: '/services/audio-restoration' },
    { label: 'Film & Media', href: '/services/film-media' },
    { label: 'Website Design', href: '/services/website-design' },
  ],
  company: [
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'Community', href: '/community' },
  ],
}

const socialLinks = [
  { icon: Instagram, href: '#', label: 'Instagram' },
  { icon: Twitter, href: '#', label: 'Twitter' },
  { icon: Youtube, href: '#', label: 'YouTube' },
  { icon: Music, href: '#', label: 'Spotify' },
]

export function Footer() {
  return (
    <footer className="relative border-t border-white/5 bg-background">
      {/* Grid overlay */}
      <div className="absolute inset-0 grid-overlay opacity-50" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2 mb-4">
              <div className="relative w-8 h-8 flex items-center justify-center">
                <div className="absolute inset-0 bg-primary/20 rounded-lg rotate-45" />
                <span className="relative font-bold text-sm">
                  <span className="text-primary">L</span>
                  <span className="text-white">C</span>
                </span>
              </div>
              <span className="font-bold text-white">Lucky-C</span>
            </Link>
            <p className="text-sm text-muted-foreground mb-6 max-w-xs">
              Music production, cinematic audio, and immersive digital experiences.
            </p>
            {/* Social links */}
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="w-9 h-9 flex items-center justify-center rounded-lg bg-white/5 hover:bg-primary/20 text-muted-foreground hover:text-primary transition-colors"
                >
                  <social.icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Music links */}
          <div>
            <h3 className="hud-label mb-4">Music</h3>
            <ul className="space-y-2">
              {footerLinks.music.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services links */}
          <div>
            <h3 className="hud-label mb-4">Services</h3>
            <ul className="space-y-2">
              {footerLinks.services.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company links */}
          <div>
            <h3 className="hud-label mb-4">Company</h3>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Lucky-C Productions. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            <span className="text-primary">Sound.</span>{' '}
            <span className="text-white">Story.</span>{' '}
            <span className="text-primary">Experience.</span>
          </p>
        </div>
      </div>

      {/* Decorative bottom accent */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
    </footer>
  )
}

export default Footer
