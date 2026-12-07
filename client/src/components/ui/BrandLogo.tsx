import logoDark from '../../assets/nutrilens-logo-dark.png'
import logoLight from '../../assets/nutrilens-logo-light.jpg'
import { useTheme } from '../../hooks/useTheme'
import { cn } from '../../utils/cn'

interface BrandLogoProps {
  className?: string
  desktopClassName?: string
  mobileClassName?: string
  forceDark?: boolean
}

export function BrandLogo({
  className,
  desktopClassName,
  mobileClassName,
  forceDark = false,
}: BrandLogoProps) {
  const { theme } = useTheme()
  const useDark = forceDark || theme === 'dark'

  return (
    <img
      src={useDark ? logoDark : logoLight}
      alt="NutriLens AI — Smart Nutrition System"
      className={cn(
        'h-12 w-auto object-contain select-none transition-transform duration-200',
        useDark ? 'brightness-105' : 'mix-blend-multiply rounded-lg',
        mobileClassName,
        desktopClassName,
        className,
      )}
    />
  )
}
