import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Globe, Flag, Calendar, Users, Award, BookOpen } from "lucide-react"
import Link from "next/link"

export function ConferenceTypes() {
  return (
    <div>
      {/* Conference Types Section */}
      <section id="konferensiya-turlari" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-balance">Konferensiya turlari</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-balance">
              Xalqaro va respublika miqyosidagi ilmiy konferensiyalarda qatnashing, tajribangizni ulashing va yangi
              bilimlar oling
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* International Conferences */}
            <Card className="relative overflow-hidden group hover:shadow-lg transition-shadow">
              <div className="absolute top-4 right-4">
                <Globe className="w-8 h-8 text-primary" />
              </div>
              <CardHeader>
                <CardTitle className="text-2xl mb-2">Xalqaro konferensiyalar</CardTitle>
                <CardDescription className="text-base">
                  Dunyo miqyosidagi tadqiqotchilar va mutaxassislar bilan aloqa o'rnating
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-primary" />
                    <span className="text-sm">500+ ishtirokchi</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Flag className="w-4 h-4 text-primary" />
                    <span className="text-sm">25+ mamlakat</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Award className="w-4 h-4 text-primary" />
                    <span className="text-sm">Sertifikat</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <BookOpen className="w-4 h-4 text-primary" />
                    <span className="text-sm">Nashr etish</span>
                  </div>
                </div>

                <div className="pt-4">
                  <h4 className="font-semibold mb-2">Yo'nalishlar:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Ta'lim texnologiyalari</li>
                    <li>• Raqamli innovatsiyalar</li>
                    <li>• Ilmiy tadqiqotlar</li>
                    <li>• Xalqaro hamkorlik</li>
                  </ul>
                </div>

                <Button className="w-full bg-primary hover:bg-primary/90">
                  <Link href="/xalqaro/batafsil" className="w-full block">
                    Batafsil ma'lumot
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Republic Conferences */}
            <Card className="relative overflow-hidden group hover:shadow-lg transition-shadow">
              <div className="absolute top-4 right-4">
                <Flag className="w-8 h-8 text-primary" />
              </div>
              <CardHeader>
                <CardTitle className="text-2xl mb-2">Respublika konferensiyalari</CardTitle>
                <CardDescription className="text-base">
                  O'zbekiston bo'ylab eng yaxshi mutaxassislar bilan hamkorlik qiling
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-primary" />
                    <span className="text-sm">200+ ishtirokchi</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    <span className="text-sm">Har oyda</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Award className="w-4 h-4 text-primary" />
                    <span className="text-sm">Diplom</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <BookOpen className="w-4 h-4 text-primary" />
                    <span className="text-sm">Maqolalar</span>
                  </div>
                </div>

                <div className="pt-4">
                  <h4 className="font-semibold mb-2">Yo'nalishlar:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Milliy ta'lim tizimi</li>
                    <li>• Mahalliy innovatsiyalar</li>
                    <li>• Yoshlar tadqiqotlari</li>
                    <li>• Amaliy loyihalar</li>
                  </ul>
                </div>

                <Button className="w-full bg-primary hover:bg-primary/90">
                  <Link href="/respublika/batafsil" className="w-full block">
                    Batafsil ma'lumot
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>


    </div>
  )
}
