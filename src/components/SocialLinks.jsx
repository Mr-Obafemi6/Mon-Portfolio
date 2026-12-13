import { FaFacebookF, FaLinkedinIn } from 'react-icons/fa6'
import { SiGithub } from 'react-icons/si'
import { socials } from '../data/site'
import { cn } from '../lib/styles'

/** Tracé officiel de la note TikTok (Simple Icons). */
const TIKTOK_PATH =
  'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z'

/** Logo TikTok réel : note blanche encadrée de cyan et de rose. */
export function TikTokLogo({ className }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d={TIKTOK_PATH} fill="#25f4ee" transform="translate(-0.6 -0.6)" />
      <path d={TIKTOK_PATH} fill="#fe2c55" transform="translate(0.6 0.5)" />
      <path d={TIKTOK_PATH} fill="#ffffff" />
    </svg>
  )
}

/** Vrais logos, dans leurs couleurs officielles, sur une tuile de marque. */
const brands = {
  github: { Icon: SiGithub, background: '#181717', color: '#ffffff' },
  linkedin: { Icon: FaLinkedinIn, background: '#0a66c2', color: '#ffffff' },
  facebook: { Icon: FaFacebookF, background: '#1877f2', color: '#ffffff' },
  tiktok: { Logo: TikTokLogo, background: '#010101', color: '#ffffff' },
}

const sizes = {
  sm: 'h-9 w-9 text-[15px]',
  md: 'h-10 w-10 text-[17px]',
  lg: 'h-11 w-11 text-lg',
}

export default function SocialLinks({ size = 'md', className, itemClassName }) {
  return (
    <ul className={cn('flex flex-wrap items-center gap-2', className)} aria-label="Réseaux sociaux">
      {socials.map((social) => {
        const brand = brands[social.icon]
        if (!brand) return null
        const { Icon, Logo } = brand
        return (
          <li key={social.name}>
            <a
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.name}
              title={social.name}
              className={cn(
                'inline-flex items-center justify-center rounded-xl shadow-sm ring-1 ring-black/10 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:ring-black/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b1f4d] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:ring-white/15 dark:hover:ring-white/25 dark:focus-visible:ring-[#60a5fa] dark:focus-visible:ring-offset-night',
                sizes[size] ?? sizes.md,
                itemClassName,
              )}
              style={{ backgroundColor: brand.background, color: brand.color }}
            >
              {Icon ? <Icon aria-hidden="true" /> : <Logo className="h-[60%] w-[60%]" />}
            </a>
          </li>
        )
      })}
    </ul>
  )
}
