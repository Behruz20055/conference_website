"use client"

import Image from "next/image"
import Link from "next/link"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Calendar, MapPin, Users } from "lucide-react"
import { conferenceApi, ConferenceStats } from "@/lib/api"

export function HeroSection() {
  const [stats, setStats] = useState<ConferenceStats | null>(null)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const statsData = await conferenceApi.getStats()
        console.log('Hero section stats data:', statsData) // Debug log
        setStats(statsData)
      } catch (error) {
        console.error('Error fetching stats:', error)
        // Fallback: fetch upcoming conferences count directly
        try {
          const upcomingResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/conferences/?status=upcoming`)
          if (upcomingResponse.ok) {
            const upcomingData = await upcomingResponse.json()
            const upcomingCount = upcomingData.results?.length || upcomingData.count || 0
            setStats({
              total_conferences: 10,
              international_conferences: 5,
              republic_conferences: 5,
              total_participants: 590,
              upcoming_conferences: upcomingCount,
              featured_conferences: 3
            })
          } else {
            // Final fallback to default stats
            setStats({
              total_conferences: 5,
              international_conferences: 2,
              republic_conferences: 3,
              total_participants: 590,
              upcoming_conferences: 3,
              featured_conferences: 3
            })
          }
        } catch (fallbackError) {
          console.error('Fallback fetch also failed:', fallbackError)
          setStats({
            total_conferences: 5,
            international_conferences: 2,
            republic_conferences: 3,
            total_participants: 590,
            upcoming_conferences: 3,
            featured_conferences: 3
          })
        }
      }
    }

    fetchStats()
  }, [])
  return (
    <section className="relative min-h-screen flex items-center">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/university-building.png"
          alt="Renessans Ta'lim Universiteti binosi"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 hero-gradient opacity-85" />
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl text-white">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-balance animate-fade-in-up">
            2025-yilda o'tkaziladigan <br /> Ilmiy konferensiyalar
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-white/90 text-balance animate-fade-in-up animation-delay-200">
            Renessans ta'lim universitetida xalqaro va respublika miqyosidagi ilmiy konferensiyalarda qatnashing va
            bilimlaringizni ulashing
          </p>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="flex items-center space-x-3 animate-fade-in-up animation-delay-400">
              <Calendar className="w-8 h-8 text-white/80" />
              <div>
                <div className="text-2xl font-bold">{stats?.total_conferences || 10}+</div>
                <div className="text-white/80">Yillik konferensiyalar</div>
              </div>
            </div>
            <div className="flex items-center space-x-3 animate-fade-in-up animation-delay-600">
              <Users className="w-8 h-8 text-white/80" />
              <div>
                <div className="text-2xl font-bold">{stats?.total_participants || 300}+</div>
                <div className="text-white/80">Ishtirokchilar</div>
              </div>
            </div>
            <div className="flex items-center space-x-3 animate-fade-in-up animation-delay-800">
              <MapPin className="w-8 h-8 text-white/80" />
              <div>
                <div className="text-2xl font-bold">
                  {stats?.upcoming_conferences !== undefined ? 
                    (stats.upcoming_conferences === 0 ? '0' : 
                     stats.upcoming_conferences === 1 ? '1' : 
                     `${stats.upcoming_conferences}+`) : 
                    '3+'}
                </div>
                <div className="text-white/80">Yaqinlashayotgan</div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up animation-delay-1000">
            <Link href="/xalqaro">
              <Button
                size="lg"
                className="bg-white text-[#133654] hover:bg-white/90 hover:scale-105 transition-all duration-300 hover:shadow-lg"
              >
                Xalqaro konferensiyalar
              </Button>
            </Link>
            <Link href="/respublika">
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-[#133654] bg-transparent hover:scale-105 transition-all duration-300 hover:shadow-lg"
              >
                Respublika konferensiyalari
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
