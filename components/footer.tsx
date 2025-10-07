import Image from "next/image"
import Link from "next/link"
import { Facebook, Instagram, Send, Youtube } from "lucide-react"

function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Logo and Description */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <Image
                src="/images/university-logo.png"
                alt="Renessans Ta'lim Universiteti"
                width={60}
                height={60}
                className="rounded-full"
              />
              <div>
                <h3 className="font-bold">Renessans Ta'lim Universiteti</h3>
                <p className="text-sm text-primary-foreground/80">Konferensiyalar markazi</p>
              </div>
            </div>
            <p className="text-primary-foreground/80 mb-4">
              Innovatsiya, sifat va istiqbol tamoyillari asosida ilmiy tadqiqotlar va xalqaro hamkorlikni
              rivojlantiramiz.
            </p>
            <div className="flex space-x-4">
              <Link
                href="https://www.facebook.com/renessans.edu/"
                className="text-primary-foreground/80 hover:text-primary-foreground"
              >
                <Facebook size={20} />
              </Link>
              <Link
                href="https://www.instagram.com/renessans.edu.uz/"
                className="text-primary-foreground/80 hover:text-primary-foreground"
              >
                <Instagram size={20} />
              </Link>
              <Link
                href="https://t.me/renessansedu_uz"
                className="text-primary-foreground/80 hover:text-primary-foreground"
              >
                <Send size={20} />
              </Link>
              <Link
                href="https://www.youtube.com/@renessansuniversity"
                className="text-primary-foreground/80 hover:text-primary-foreground"
              >
                <Youtube size={20} />
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Tezkor havolalar</h4>
            <ul className="space-y-2 text-primary-foreground/80">
              <li>
                <Link href="/" className="hover:text-primary-foreground">
                  Bosh sahifa
                </Link>
              </li>
              <li>
                <Link href="/xalqaro" className="hover:text-primary-foreground">
                  Xalqaro
                </Link>
              </li>
              <li>
                <Link href="/respublika" className="hover:text-primary-foreground">
                  Respublika
                </Link>
              </li>
              <li>
                {/* <Link href="/#konferensiya-turlari" className="hover:text-primary-foreground">
                  Haqida
                </Link>
              </li>
              <li>
                <Link href="/#biz-bilan-boglaning" className="hover:text-primary-foreground">
                  Aloqa
                </Link> */}
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-semibold mb-4">Aloqa</h4>
            <ul className="space-y-2 text-primary-foreground/80">
              <li>+998 55 506 70 07</li>
              <li>conference@renessans.uz</li>
              <li>Toshkent sh., Shayxontohur tumani</li>
              <li>Dush-Juma: 9:00 - 18:00</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 mt-8 pt-8 text-center text-primary-foreground/80">
          <p>&copy; 2025 Renessans Ta'lim Universiteti. Barcha huquqlar himoyalangan.</p>
        </div>
      </div>
    </footer>
  )
}

export { Footer }
export default Footer
