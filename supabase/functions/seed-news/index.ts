import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log("Starting news seeding process...");

    // Get all profiles
    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("id, full_name")
      .eq("is_verified", true)
      .limit(10);

    if (profilesError) {
      console.error("Error fetching profiles:", profilesError);
      throw profilesError;
    }

    if (!profiles || profiles.length === 0) {
      throw new Error("No verified profiles found");
    }

    console.log(`Found ${profiles.length} verified profiles`);

    const newsCategories = [
      "Alumni Story",
      "Event",
      "Announcement",
      "Achievement",
      "Career Update",
      "Research",
    ];

    const newsData = [
      {
        title: "Alumni Reunion 2025: A Memorable Gathering",
        excerpt:
          "Alumni from various generations gathered to celebrate the bonds formed at SMAK Makassar.",
        content: `The IKASMAK Alumni Reunion 2025 was a resounding success, bringing together alumni from different graduating classes. The event featured networking sessions, panel discussions about industry trends in analytical chemistry, and cultural performances. 

Over 200 alumni attended the event, sharing their experiences and career journeys. The highlight was a panel discussion featuring successful alumni working in pharmaceutical, environmental, and food industries.

The reunion also served as a platform to strengthen the alumni network and discuss future collaboration opportunities. Many attendees expressed their gratitude for the education and skills they received at SMAK Makassar.`,
        category: "Event",
        image_url: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622",
      },
      {
        title: "Outstanding Achievement in Environmental Research",
        excerpt:
          "SMAK alumnus receives national recognition for groundbreaking research in water quality analysis.",
        content: `We are proud to announce that Dr. Sarah Wijaya, a distinguished alumnus of SMAK Makassar, has received the National Environmental Research Award for her exceptional work in water quality monitoring systems.

Her innovative approach to detecting microplastics in water sources has been adopted by several environmental agencies across Indonesia. Dr. Wijaya credits her strong foundation in analytical chemistry from SMAK for her success.

The research has significant implications for environmental protection and public health. Her work continues to inspire current students and young researchers in the field.`,
        category: "Achievement",
        image_url: "https://images.unsplash.com/photo-1532094349884-543bc11b234d",
      },
      {
        title: "Career Workshop Series: Industry Insights",
        excerpt:
          "Monthly workshops connecting alumni with students for career guidance and mentorship.",
        content: `IKASMAK is launching a new monthly career workshop series designed to bridge the gap between education and industry. The workshops will feature successful alumni sharing their career experiences and providing practical advice to current students and recent graduates.

Topics will cover various sectors including pharmaceuticals, petrochemicals, food and beverage, cosmetics, and environmental consulting. Each session includes networking opportunities and one-on-one mentorship matching.

The first workshop titled "Breaking into Pharmaceutical Industry" will be held next month. Registration is open to all IKASMAK members.`,
        category: "Event",
        image_url: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0",
      },
      {
        title: "Alumni Business Spotlight: Analytical Laboratory Services",
        excerpt:
          "How one alumnus built a successful analytical laboratory from the ground up.",
        content: `Meet Rahman Kusuma, class of 2015, who successfully established one of Makassar's leading analytical laboratory service providers. His company specializes in food safety testing, environmental analysis, and quality control services.

Starting with just two employees in 2018, the company now employs over 25 staff members, many of whom are fellow SMAK alumni. Rahman shares that the technical skills and attention to detail he learned at SMAK were instrumental in building his business.

The laboratory has become a trusted partner for food manufacturers, restaurants, and government agencies. Rahman continues to collaborate with SMAK by providing internship opportunities for current students.`,
        category: "Alumni Story",
        image_url: "https://images.unsplash.com/photo-1581093458791-9f3c3200a046",
      },
      {
        title: "New Partnership with Leading Pharmaceutical Companies",
        excerpt:
          "IKASMAK announces strategic partnerships to enhance career opportunities for members.",
        content: `We are excited to announce new strategic partnerships with three leading pharmaceutical companies in Indonesia. These partnerships will provide exclusive job opportunities, internships, and professional development programs for IKASMAK members.

The companies include PT Kimia Farma, PT Kalbe Farma, and PT Indofarma. Each company has committed to offering priority consideration for IKASMAK members in their recruitment processes.

Additionally, the partnerships include sponsored training programs in Good Laboratory Practice (GLP), Good Manufacturing Practice (GMP), and advanced analytical techniques. More details will be shared in the coming weeks.`,
        category: "Announcement",
        image_url: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d",
      },
      {
        title: "Alumni Research Collaboration Yields Innovation",
        excerpt:
          "Cross-generational alumni collaboration produces patented analytical method.",
        content: `A remarkable collaboration between alumni from the 2010 and 2018 graduating classes has resulted in a patented analytical method for rapid pesticide detection in agricultural products.

The team, consisting of five alumni working in different institutions, leveraged their diverse expertise to develop this innovative solution. The method significantly reduces testing time from days to hours while maintaining high accuracy.

This success story demonstrates the power of the IKASMAK network in fostering innovation. The team is now working with agricultural cooperatives to implement the technology on a larger scale.`,
        category: "Research",
        image_url: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69",
      },
      {
        title: "International Conference Participation",
        excerpt:
          "IKASMAK members present research at international analytical chemistry conference.",
        content: `A delegation of IKASMAK members recently participated in the Asian Conference on Analytical Chemistry in Bangkok, Thailand. The team presented five research papers covering topics from pharmaceutical analysis to environmental monitoring.

The conference provided an excellent platform for our alumni to showcase their work and network with international colleagues. Several attendees received recognition for their high-quality presentations.

This participation highlights the continued contribution of SMAK alumni to the advancement of analytical chemistry in the region. IKASMAK continues to support members in attending professional conferences.`,
        category: "Achievement",
        image_url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87",
      },
      {
        title: "Alumni Fund Supports Student Scholarships",
        excerpt:
          "New scholarship program funded by alumni contributions helps deserving students.",
        content: `Thanks to generous contributions from alumni, IKASMAK has established a scholarship fund that will support five deserving students annually. The scholarships will cover tuition fees and provide allowances for laboratory supplies.

The initiative was launched in response to the economic challenges faced by many students. Alumni contributions have already exceeded the initial target, demonstrating the strong commitment to supporting the next generation.

Recipients will be selected based on academic merit and financial need. The program also includes mentorship opportunities with alumni working in relevant industries.`,
        category: "Announcement",
        image_url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1",
      },
      {
        title: "Industry Visit Program Connects Theory and Practice",
        excerpt:
          "Students gain valuable insights through visits to alumni workplaces.",
        content: `The IKASMAK Industry Visit Program continues to provide students with invaluable exposure to real-world applications of analytical chemistry. This semester, students visited pharmaceutical manufacturing plants, environmental testing laboratories, and food quality control facilities.

Alumni hosts provided detailed tours and shared insights about career paths, industry challenges, and emerging technologies. Students were particularly impressed by the sophisticated instrumentation and quality systems in place.

The program has been instrumental in helping students understand career options and build professional connections before graduation. Alumni participation has been overwhelming, with many volunteering to host future visits.`,
        category: "Event",
        image_url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758",
      },
      {
        title: "Alumni Profile: Rising Star in Cosmetics Industry",
        excerpt:
          "From SMAK classroom to leading cosmetics quality assurance manager.",
        content: `This month we profile Dewi Lestari, a 2016 graduate who has quickly risen through the ranks in the cosmetics industry. Now serving as Quality Assurance Manager at a major international cosmetics brand, Dewi oversees product safety and quality for the Southeast Asian market.

Her role involves developing testing protocols, managing laboratory teams, and ensuring compliance with international standards. Dewi credits her analytical mindset developed at SMAK as the foundation of her success.

She remains active in IKASMAK, regularly mentoring younger alumni and participating in career guidance sessions. Dewi's advice to current students: "Master the fundamentals, stay curious, and never stop learning."`,
        category: "Alumni Story",
        image_url: "https://images.unsplash.com/photo-1556228720-195a672e8a03",
      },
      {
        title: "Environmental Monitoring Initiative Launched",
        excerpt:
          "Alumni volunteer network to conduct environmental monitoring in Makassar.",
        content: `IKASMAK has launched an environmental monitoring initiative where alumni volunteer their expertise to conduct regular water and air quality assessments in Makassar. The program aims to provide data for community awareness and environmental protection.

The initiative brings together alumni from environmental agencies, laboratories, and academia. Monthly monitoring activities are conducted at key locations around the city, with results shared publicly.

This community service project demonstrates IKASMAK's commitment to leveraging professional skills for public benefit. The data collected will also be used for educational purposes and potential research collaborations.`,
        category: "Announcement",
        image_url: "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9",
      },
      {
        title: "Alumni Mentorship Program Celebrates First Year",
        excerpt:
          "Successful first year of mentorship program connects experienced alumni with recent graduates.",
        content: `The IKASMAK Mentorship Program marks its first anniversary with remarkable success stories. The program has matched 50 recent graduates with experienced alumni mentors across various industries.

Participants report significant benefits including career guidance, job referrals, and professional skill development. Several mentees have secured positions at their mentors' companies or through their professional networks.

The program will expand next year to include group mentorship sessions and industry-specific tracks. Alumni interested in becoming mentors are encouraged to register through the IKASMAK portal.`,
        category: "Announcement",
        image_url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c",
      },
      {
        title: "Alumni Excellence Awards 2025 Announced",
        excerpt:
          "Recognizing outstanding contributions in professional achievement and community service.",
        content: `IKASMAK is proud to announce the recipients of the 2025 Alumni Excellence Awards. These awards recognize alumni who have demonstrated exceptional achievement in their professional careers and made significant contributions to the community.

This year's awardees include a pharmaceutical research director, an environmental consultant who pioneered waste management solutions, and a laboratory entrepreneur who has created employment for over 30 people.

The awards ceremony will be held during the annual reunion, where recipients will share their journeys and inspire fellow alumni. Nominations for next year's awards will open in September.`,
        category: "Achievement",
        image_url: "https://images.unsplash.com/photo-1567427017947-545c5f8d16ad",
      },
      {
        title: "Digital Skills Workshop for Alumni",
        excerpt:
          "Upskilling program helps alumni adapt to digital transformation in laboratories.",
        content: `In response to the increasing digitalization of laboratory operations, IKASMAK is organizing a series of workshops on digital skills. Topics include laboratory information management systems (LIMS), data analytics, and automation.

The workshops feature hands-on training with industry-standard software and real-world case studies. Experienced alumni and industry trainers share practical tips for implementing digital solutions.

These sessions aim to keep IKASMAK members competitive in the evolving job market. All workshops are offered free to members, thanks to sponsorship from partner companies.`,
        category: "Event",
        image_url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71",
      },
      {
        title: "Alumni Startup Success: Lab Equipment Distributor",
        excerpt:
          "Entrepreneurial alumnus fills market gap with laboratory equipment supply business.",
        content: `Congratulations to Ahmad Fauzi, class of 2014, whose laboratory equipment distribution company has become a leading supplier in Eastern Indonesia. The company provides analytical instruments, glassware, and chemicals to laboratories across the region.

Starting from a small office in 2019, the business has grown to serve over 100 clients including universities, hospitals, and industrial laboratories. Ahmad identified the market opportunity through his own experience struggling to source quality equipment.

The company also offers technical support and training services. Ahmad actively recruits fellow alumni and provides them with opportunities to develop business and technical skills.`,
        category: "Alumni Story",
        image_url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40",
      },
      {
        title: "Research Grant Opportunities for Alumni",
        excerpt:
          "IKASMAK partners with research institutions to offer funding for collaborative projects.",
        content: `IKASMAK announces new research grant opportunities for alumni interested in collaborative research projects. In partnership with several research institutions, the program offers funding up to 50 million rupiah per project.

Priority areas include food safety, environmental monitoring, pharmaceutical analysis, and method development. Both individual and team applications are welcome, with preference given to cross-institutional collaborations.

This initiative aims to promote continuous learning and innovation among alumni while contributing to scientific advancement. Application guidelines and deadlines will be announced through the IKASMAK newsletter.`,
        category: "Announcement",
        image_url: "https://images.unsplash.com/photo-1453928582365-b6ad33cbcf64",
      },
      {
        title: "Professional Certification Support Program",
        excerpt:
          "IKASMAK subsidizes professional certification costs for members.",
        content: `To enhance professional credentials of members, IKASMAK is launching a certification support program. The program provides financial assistance for professional certifications including ISO auditor training, laboratory analyst certification, and quality management credentials.

Members can receive subsidies covering up to 70% of certification costs. The program aims to help alumni remain competitive and advance in their careers through recognized professional qualifications.

Eligible certifications must be relevant to analytical chemistry, quality assurance, or laboratory management. Applications are reviewed quarterly by the professional development committee.`,
        category: "Announcement",
        image_url: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85",
      },
      {
        title: "Alumni Sports Tournament Promotes Health and Bonding",
        excerpt:
          "Annual sports tournament brings together alumni in friendly competition.",
        content: `The IKASMAK Sports Tournament 2025 was a fantastic day of healthy competition and camaraderie. Over 150 alumni participated in various sports including futsal, badminton, volleyball, and table tennis.

The event provided a wonderful opportunity for alumni to reconnect outside of professional settings. Teams were mixed across graduating years, fostering connections between different generations of alumni.

Beyond the competition, the event emphasized the importance of maintaining work-life balance and physical health. Plans are already underway for next year's tournament with additional sports categories.`,
        category: "Event",
        image_url: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211",
      },
      {
        title: "Alumni Contribution to COVID-19 Testing",
        excerpt:
          "SMAK alumni played crucial role in expanding COVID-19 testing capacity.",
        content: `During the pandemic, numerous SMAK alumni working in diagnostic laboratories made significant contributions to expanding COVID-19 testing capacity in Sulawesi. Many alumni trained additional laboratory technicians and helped establish new testing facilities.

Their expertise in analytical procedures and quality control was invaluable in ensuring accurate and reliable test results. Several alumni worked extended hours to meet the surge in testing demand.

This collective effort demonstrated the important role analytical chemistry professionals play in public health crises. The experience has led to lasting improvements in laboratory infrastructure and emergency preparedness.`,
        category: "Achievement",
        image_url: "https://images.unsplash.com/photo-1584036561566-baf8f5f1b144",
      },
      {
        title: "New Alumni Directory Platform Launched",
        excerpt:
          "Enhanced online platform makes it easier to connect with fellow alumni.",
        content: `IKASMAK is pleased to announce the launch of an enhanced alumni directory platform. The new system offers advanced search capabilities, allowing members to find alumni by graduation year, industry, location, or expertise.

Features include private messaging, professional profile updates, and event registration. The platform also facilitates mentorship matching and job posting for alumni-owned businesses.

The directory aims to strengthen the IKASMAK network by making it easier to leverage collective knowledge and opportunities. All members are encouraged to update their profiles and explore the new features.`,
        category: "Announcement",
        image_url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f",
      },
    ];

    console.log(`Preparing to insert ${newsData.length} news posts...`);

    // Insert news with random authors from verified profiles
    const newsToInsert = newsData.map((news, index) => {
      const author = profiles[index % profiles.length];
      const permalink = news.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

      return {
        ...news,
        author_id: author.id,
        permalink,
        featured: index < 3, // First 3 are featured
        published: true,
      };
    });

    const { data: insertedNews, error: newsError } = await supabase
      .from("news")
      .insert(newsToInsert)
      .select();

    if (newsError) {
      console.error("Error inserting news:", newsError);
      throw newsError;
    }

    console.log(`Successfully inserted ${insertedNews.length} news posts`);

    return new Response(
      JSON.stringify({
        success: true,
        message: `Successfully created ${insertedNews.length} news posts`,
        data: insertedNews,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("Error in seed-news function:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
