import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Phone, Mail, MapPin, Clock } from "lucide-react"

export function ContactSection() {
  return (
    <section id="biz-bilan-boglaning" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-balance">Biz bilan bog'laning</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-balance">
            Konferensiyalar haqida qo'shimcha ma'lumot olish uchun biz bilan aloqaga chiqing
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Contact Info */}
          <div className="space-y-6">
            <Card>
              <CardContent className="flex items-center space-x-4 p-6">
                <Phone className="w-6 h-6 text-primary" />
                <div>
                  <h3 className="font-semibold">Telefon</h3>
                  <p className="text-muted-foreground">+998 55 506 70 07</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center space-x-4 p-6">
                <Mail className="w-6 h-6 text-primary" />
                <div>
                  <h3 className="font-semibold">Email</h3>
                  <p className="text-muted-foreground">conference@renessans.uz</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center space-x-4 p-6">
                <MapPin className="w-6 h-6 text-primary" />
                <div>
                  <h3 className="font-semibold">Manzil</h3>
                  <p className="text-muted-foreground">Toshkent sh., Shayxontohur tumani</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center space-x-4 p-6">
                <Clock className="w-6 h-6 text-primary" />
                <div>
                  <h3 className="font-semibold">Ish vaqti</h3>
                  <p className="text-muted-foreground">Dush-Juma: 8:30 - 18:00</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form */}
          <Card>
            <CardHeader>
              <CardTitle>Xabar yuborish</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input placeholder="Ismingiz" />
                <Input placeholder="Familiyangiz" />
              </div>
              <Input placeholder="Email manzilingiz" type="email" />
              <Input placeholder="Telefon raqamingiz" />
              <Textarea placeholder="Xabaringiz" rows={4} />
              <Button className="w-full bg-primary hover:bg-primary/90">Xabar yuborish</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
