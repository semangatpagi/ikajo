import PublicHeader from "@/components/PublicHeader";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Phone, Mail, Users } from "lucide-react";

const ContactUs = () => {
  const representatives = [
    {
      region: "Makassar",
      coordinator: "Ahmad Yani, S.Si",
      phone: "+62 811-1234-5678",
      email: "makassar@ikasmak.or.id"
    },
    {
      region: "Jakarta",
      coordinator: "Siti Aminah, S.Si",
      phone: "+62 812-2345-6789",
      email: "jakarta@ikasmak.or.id"
    },
    {
      region: "Surabaya",
      coordinator: "Budi Santoso, S.Si",
      phone: "+62 813-3456-7890",
      email: "surabaya@ikasmak.or.id"
    },
    {
      region: "Bandung",
      coordinator: "Rina Wijaya, S.Si",
      phone: "+62 814-4567-8901",
      email: "bandung@ikasmak.or.id"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader className="my-0 py-1" />
      
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-8">Contact & Perwakilan</h1>
          
          <section className="mb-12">
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold mb-6">Sekretariat Pusat IKA SMAK</h2>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold mb-1">Alamat</h3>
                      <p className="text-muted-foreground">
                        Jl. Perintis Kemerdekaan KM. 10<br />
                        Makassar, Sulawesi Selatan 90245
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold mb-1">Telepon</h3>
                      <p className="text-muted-foreground">
                        +62 411 123 4567<br />
                        +62 811 1234 5678
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold mb-1">Email</h3>
                      <p className="text-muted-foreground">
                        info@ikasmak.or.id<br />
                        admin@ikasmak.or.id
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-6">
              <Users className="w-8 h-8 text-primary" />
              <h2 className="text-2xl font-bold">Perwakilan Regional</h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              {representatives.map((rep, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-semibold mb-1">{rep.region}</h3>
                    <p className="text-primary font-medium mb-4">{rep.coordinator}</p>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="w-4 h-4" />
                        <span className="text-sm">{rep.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="w-4 h-4" />
                        <span className="text-sm">{rep.email}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default ContactUs;
