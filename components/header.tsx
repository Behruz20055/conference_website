"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Menu, X } from "lucide-react"

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <header className="bg-white border-b border-border sticky top-0 z-50 animate-slide-in-down">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3 hover:scale-105 transition-transform duration-200">
            <Image
              src="/images/university-logo.png"
              alt="Renessans Ta'lim Universiteti"
              width={60}
              height={60}
              className="rounded-full"
            />
            <div className="hidden md:block">
              <h1 className="text-lg font-bold text-primary">RENESSANS TA'LIM UNIVERSITETI</h1>
              <p className="text-xs text-muted-foreground">Konferensiyalar markazi</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-16">
            <Link
              href="/"
              className="text-foreground hover:text-primary transition-all duration-200 hover:scale-105 relative group"
            >
              Bosh sahifa
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-200 group-hover:w-full"></span>
            </Link>
            <Link
              href="/xalqaro"
              className="text-foreground hover:text-primary transition-all duration-200 hover:scale-105 relative group"
            >
              Xalqaro
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-200 group-hover:w-full"></span>
            </Link>
            <Link
              href="/respublika"
              className="text-foreground hover:text-primary transition-all duration-200 hover:scale-105 relative group"
            >
              Respublika
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-200 group-hover:w-full"></span>
            </Link>
          </nav>

          {/* CTA Button removed */}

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
              <Link
                href="/"
                className="text-foreground hover:text-primary transition-colors hover:translate-x-2 duration-200"
              >
                Bosh sahifa
              </Link>
              <Link
                href="/xalqaro"
                className="text-foreground hover:text-primary transition-colors hover:translate-x-2 duration-200"
              >
                Xalqaro
              </Link>
              <Link
                href="/respublika"
                className="text-foreground hover:text-primary transition-colors hover:translate-x-2 duration-200"
              >
                Respublika
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}

export { Header }
export default Header
