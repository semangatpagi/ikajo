import { Link } from "react-router-dom";
import logoIKASMAK from "@/assets/logoIKASMAK.png";
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-[#0d72c3] text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Logo & Description */}
          <div className="col-span-1 md:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-block mb-4">
              <img src={logoIKASMAK} alt="IKA SMAK Logo" className="h-24 object-contain" />
            </Link>
            <p className="text-white/80 text-sm leading-relaxed">
              Ikatan Alumni Sekolah Analisis Kimia Makassar - Membangun jaringan profesional alumni yang solid dan bermanfaat.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Menu</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-white/80 hover:text-white transition-colors text-sm">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/aboutus" className="text-white/80 hover:text-white transition-colors text-sm">
                  Tentang IKASMAK
                </Link>
              </li>
              <li>
                <Link to="/kabarIKA" className="text-white/80 hover:text-white transition-colors text-sm">
                  Kabar IKASMAK
                </Link>
              </li>
              <li>
                <Link to="/industrial-relation" className="text-white/80 hover:text-white transition-colors text-sm">
                  Industrial Relationship
                </Link>
              </li>
              <li>
                <Link to="/contactus" className="text-white/80 hover:text-white transition-colors text-sm">
                  Contact & Perwakilan
                </Link>
              </li>
            </ul>
          </div>

          {/* Member Area */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Member Area</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/alumni" className="text-white/80 hover:text-white transition-colors text-sm">
                  Login Member
                </Link>
              </li>
              <li>
                <Link to="/events" className="text-white/80 hover:text-white transition-colors text-sm">
                  Event Alumni
                </Link>
              </li>
              <li>
                <Link to="/lowongan-kerja" className="text-white/80 hover:text-white transition-colors text-sm">
                  Lowongan Kerja
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Kontak</h3>
            <ul className="space-y-3">
              <li className="flex items-start">
                <MapPin className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
                <span className="text-white/80 text-sm">
                  Makassar, Sulawesi Selatan, Indonesia
                </span>
              </li>
              <li className="flex items-center">
                <Mail className="w-5 h-5 mr-2 flex-shrink-0" />
                <a href="mailto:info@ikasakmasmakma.or.id" className="text-white/80 hover:text-white transition-colors text-sm">
                  info@ikasakmasmakma.or.id
                </a>
              </li>
              <li className="flex items-center">
                <Phone className="w-5 h-5 mr-2 flex-shrink-0" />
                <span className="text-white/80 text-sm">+62 xxx xxxx xxxx</span>
              </li>
            </ul>

            {/* Social Media */}
            <div className="flex space-x-4 mt-6">
              <a href="#" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-white/20 pt-8">
          <p className="text-center text-white/70 text-sm">
            © {new Date().getFullYear()} IKA SAKMA/SMAK Makassar. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
