"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Menu, X, ArrowLeft } from "lucide-react"
import { conferenceApi } from "@/lib/api"

interface ConferenceHeaderProps {
  activeSection?: string
  onSectionClick?: (section: string) => void
  conferenceSlug?: string
}

function ConferenceHeader({ activeSection, onSectionClick, conferenceSlug }: ConferenceHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [conferenceType, setConferenceType] = useState<string | null>(null)

  // Fetch conference type to determine correct routing
  useEffect(() => {
    const fetchConferenceType = async () => {
      if (!conferenceSlug) {
        return
      }
      
      try {
        const conference = await conferenceApi.getConference(conferenceSlug)
        setConferenceType(conference.conference_type.name)
      } catch (error) {
        console.error('Error fetching conference:', error)
        // Default to international if we can't determine the type
        setConferenceType('international')
      }
    }

    fetchConferenceType()
  }, [conferenceSlug])

  // Determine the about page URL based on conference type
  const getAboutUrl = () => {
    if (!conferenceType || !conferenceSlug) return '/'
    
    return conferenceType === 'international' 
      ? `/xalqaro/${conferenceSlug}`
      : `/respublika/${conferenceSlug}`
  }

  const navigationItems = [
    { id: 'about', label: 'Konferensiya haqida', href: getAboutUrl() },
    { id: 'venues', label: 'Tashrif manzillari', href: conferenceSlug ? `/conference/${conferenceSlug}/venues` : '/' },
    { id: 'materials', label: 'Konferensiya materiallari', href: conferenceSlug ? `/conference/${conferenceSlug}/materials` : '/' },
    { id: 'register', label: "Ro'yxatdan o'tish", href: conferenceSlug ? `/royxatdan-otish?conference=${conferenceSlug}` : '/royxatdan-otish' }
  ]

  const handleSectionClick = (item: any) => {
    if (item.href) {
      // Navigate to external page
      window.location.href = item.href
    } else if (onSectionClick) {
      // Scroll to section on same page
      onSectionClick(item.id)
    }
    setIsMenuOpen(false)
  }

  return (
    <header className="bg-white border-b border-border sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo Only */}
          <Link href="/" className="flex items-center space-x-3">
            <Image
              src="/images/university-logo.png"
              alt="Renessans Ta'lim Universiteti"
              width={40}
              height={40}
              className="rounded-full"
            />
            <div className="hidden md:block">
              <h1 className="text-sm font-bold text-primary">RENESSANS TA'LIM UNIVERSITETI</h1>
              <p className="text-xs text-muted-foreground">Konferensiyalar markazi</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSectionClick(item)}
                className={`text-sm transition-all duration-200 hover:text-primary relative group ${
                  activeSection === item.id ? 'text-primary font-semibold' : 'text-foreground'
                }`}
              >
                {item.label}
                <span className={`absolute -bottom-1 left-0 h-0.5 bg-primary transition-all duration-200 ${
                  activeSection === item.id ? 'w-full' : 'w-0 group-hover:w-full'
                }`}></span>
              </button>
            ))}
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden transition-transform duration-200 hover:scale-110"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <div className={`transition-transform duration-300 ${isMenuOpen ? "rotate-180" : ""}`}>
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </div>
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border animate-slide-in-down">
            <nav className="flex flex-col space-y-4">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSectionClick(item)}
                  className={`text-left transition-colors hover:translate-x-2 duration-200 ${
                    activeSection === item.id ? 'text-primary font-semibold' : 'text-foreground hover:text-primary'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}

export { ConferenceHeader }
export default ConferenceHeader