import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { Target, Eye, Award } from "lucide-react"

export function AboutSection() {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-balance">Innovatsiya, sifat va istiqbol</h2>
            <p className="text-lg text-muted-foreground mb-8 text-balance">
              Renessans Ta'lim Universiteti O'zbekistondagi eng yetakchi ta'lim muassasalaridan biri bo'lib, ilmiy
              tadqiqotlar va xalqaro hamkorlik sohasida katta yutuqlarga erishgan.
            </p>

            <div className="grid gap-6">
              <Card>
                <CardContent className="flex items-start space-x-4 p-6">
                  <Target className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold mb-2">Maqsadimiz</h3>
                    <p className="text-muted-foreground">
                      Ilmiy tadqiqotlarni rivojlantirish va xalqaro standartlarga mos ta'lim berish
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-start space-x-4 p-6">
                  <Eye className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold mb-2">Vazifamiz</h3>
                    <p className="text-muted-foreground">
                      Yoshlarni zamonaviy bilim va ko'nikmalar bilan ta'minlash, innovatsion yondashuvlarni qo'llash
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-start space-x-4 p-6">
                  <Award className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold mb-2">Yutuqlarimiz</h3>
                    <p className="text-muted-foreground">
                      50+ xalqaro konferensiya, 1000+ ilmiy maqola va ko'plab xalqaro mukofotlar
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Image */}
          <div className="relative">
            <div className="aspect-[4/3] relative rounded-lg overflow-hidden">
              <Image
                src="/images/university-building.png"
                alt="Renessans Ta'lim Universiteti"
                fill
                className="object-cover"
              />
            </div>

            {/* Stats Overlay */}
            <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-lg shadow-lg border">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary">2022</div>
                  <div className="text-sm text-muted-foreground">Tashkil etilgan</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary">13000+</div>
                  <div className="text-sm text-muted-foreground">Talabalar</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
