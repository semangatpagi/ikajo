import PublicHeader from "@/components/PublicHeader";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, Users, Briefcase, TrendingUp } from "lucide-react";

const IndustrialRelation = () => {
  const partners = [
    { name: "PT Kimia Farma", category: "Farmasi", jobs: 5 },
    { name: "PT Pertamina", category: "Energi", jobs: 3 },
    { name: "PT Unilever Indonesia", category: "FMCG", jobs: 4 },
    { name: "PT Pupuk Indonesia", category: "Agrokimia", jobs: 2 }
  ];

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader className="my-0 py-1" />
      
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-8">Industrial Relationship</h1>
          
          <section className="mb-12">
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              IKA SMAK menjalin kerjasama strategis dengan berbagai industri untuk membuka peluang karir 
              dan pengembangan profesional bagi para alumni.
            </p>

            <div className="grid md:grid-cols-4 gap-6 mb-12">
              <Card>
                <CardContent className="p-6 text-center">
                  <Building2 className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h3 className="text-2xl font-bold mb-2">50+</h3>
                  <p className="text-muted-foreground">Mitra Industri</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <Users className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h3 className="text-2xl font-bold mb-2">200+</h3>
                  <p className="text-muted-foreground">Alumni Terserap</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <Briefcase className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h3 className="text-2xl font-bold mb-2">30+</h3>
                  <p className="text-muted-foreground">Lowongan Aktif</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <TrendingUp className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h3 className="text-2xl font-bold mb-2">95%</h3>
                  <p className="text-muted-foreground">Tingkat Penempatan</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-6">Mitra Industri Kami</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {partners.map((partner, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-xl font-semibold">{partner.name}</h3>
                      <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm">
                        {partner.category}
                      </span>
                    </div>
                    <p className="text-muted-foreground mb-4">
                      Kerjasama dalam bidang rekrutmen, pelatihan, dan pengembangan SDM di industri kimia.
                    </p>
                    <div className="flex items-center gap-2 text-sm">
                      <Briefcase className="w-4 h-4 text-primary" />
                      <span className="text-muted-foreground">{partner.jobs} lowongan tersedia</span>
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

export default IndustrialRelation;
