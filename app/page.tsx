import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { ConferenceTypes } from "@/components/conference-types"
import { Footer } from "@/components/footer"

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <HeroSection />
        <ConferenceTypes />
      </main>
      <Footer />
    </div>
  )
}
