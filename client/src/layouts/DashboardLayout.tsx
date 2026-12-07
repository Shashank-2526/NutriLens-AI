import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import ananyaAvatar from '../assets/ananya.jpg'
import { Sidebar } from '../components/navigation/Sidebar'
import { TopBar } from '../components/navigation/TopBar'
import { HelpChatbotFab } from '../components/ui/HelpChatbotFab'

export function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen overflow-x-hidden bg-bg text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-green-deep focus:px-3 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to main content
      </a>

      <Sidebar
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-[244px]">
        <TopBar
          onOpenMenu={() => setMobileMenuOpen(true)}
          avatarSrc={ananyaAvatar}
        />

        <main
          id="main-content"
          className="animate-rise mx-auto w-full max-w-[1220px] flex-1 px-4 py-7 sm:px-8"
        >
          <Outlet />
        </main>
      </div>

      <HelpChatbotFab />
    </div>
  )
}
