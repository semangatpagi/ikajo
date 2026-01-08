
import { Alumni } from "../types/alumni";

// Mock data for the alumni
const mockAlumni: Alumni[] = [
  {
    id: 1,
    name: "Budi Santoso",
    graduationYear: 2020,
    city: "Jakarta",
    profession: "Software Engineer",
    avatar: "https://randomuser.me/api/portraits/men/1.jpg",
    email: "budi.santoso@example.com",
    linkedIn: "linkedin.com/in/budisantoso"
  },
  {
    id: 2,
    name: "Siti Rahayu",
    graduationYear: 2019,
    city: "Surabaya",
    profession: "Data Analyst",
    avatar: "https://randomuser.me/api/portraits/women/2.jpg",
    email: "siti.rahayu@example.com"
  },
  {
    id: 3,
    name: "Ahmad Hidayat",
    graduationYear: 2021,
    city: "Bandung",
    profession: "UI/UX Designer",
    avatar: "https://randomuser.me/api/portraits/men/3.jpg",
    email: "ahmad.hidayat@example.com",
    linkedIn: "linkedin.com/in/ahmadhidayat"
  },
  {
    id: 4,
    name: "Dewi Kusuma",
    graduationYear: 2018,
    city: "Yogyakarta",
    profession: "Marketing Manager",
    avatar: "https://randomuser.me/api/portraits/women/4.jpg",
    email: "dewi.kusuma@example.com"
  },
  {
    id: 5,
    name: "Rudi Pratama",
    graduationYear: 2020,
    city: "Semarang",
    profession: "Product Manager",
    avatar: "https://randomuser.me/api/portraits/men/5.jpg",
    email: "rudi.pratama@example.com",
    linkedIn: "linkedin.com/in/rudipratama"
  },
  {
    id: 6,
    name: "Rina Wijaya",
    graduationYear: 2019,
    city: "Jakarta",
    profession: "Graphic Designer",
    avatar: "https://randomuser.me/api/portraits/women/6.jpg",
    email: "rina.wijaya@example.com"
  },
  {
    id: 7,
    name: "Andi Saputra",
    graduationYear: 2021,
    city: "Medan",
    profession: "Full Stack Developer",
    avatar: "https://randomuser.me/api/portraits/men/7.jpg",
    email: "andi.saputra@example.com",
    linkedIn: "linkedin.com/in/andisaputra"
  },
  {
    id: 8,
    name: "Nina Agustina",
    graduationYear: 2018,
    city: "Makassar",
    profession: "Content Writer",
    avatar: "https://randomuser.me/api/portraits/women/8.jpg",
    email: "nina.agustina@example.com"
  },
  {
    id: 9,
    name: "Doni Pratama",
    graduationYear: 2020,
    city: "Surabaya",
    profession: "Backend Engineer",
    avatar: "https://randomuser.me/api/portraits/men/9.jpg",
    email: "doni.pratama@example.com",
    linkedIn: "linkedin.com/in/donipratama"
  },
  {
    id: 10,
    name: "Lina Susanti",
    graduationYear: 2019,
    city: "Bandung",
    profession: "Project Manager",
    avatar: "https://randomuser.me/api/portraits/women/10.jpg",
    email: "lina.susanti@example.com"
  },
  {
    id: 11,
    name: "Eko Purnomo",
    graduationYear: 2021,
    city: "Jakarta",
    profession: "DevOps Engineer",
    avatar: "https://randomuser.me/api/portraits/men/11.jpg",
    email: "eko.purnomo@example.com",
    linkedIn: "linkedin.com/in/ekopurnomo"
  },
  {
    id: 12,
    name: "Maya Indah",
    graduationYear: 2018,
    city: "Yogyakarta",
    profession: "UX Researcher",
    avatar: "https://randomuser.me/api/portraits/women/12.jpg",
    email: "maya.indah@example.com"
  },
  {
    id: 13,
    name: "Rizki Ramadhan",
    graduationYear: 2020,
    city: "Malang",
    profession: "Mobile Developer",
    avatar: "https://randomuser.me/api/portraits/men/13.jpg",
    email: "rizki.ramadhan@example.com",
    linkedIn: "linkedin.com/in/rizkiramadhan"
  },
  {
    id: 14,
    name: "Putri Setiawan",
    graduationYear: 2019,
    city: "Jakarta",
    profession: "HR Manager",
    avatar: "https://randomuser.me/api/portraits/women/14.jpg",
    email: "putri.setiawan@example.com"
  },
  {
    id: 15,
    name: "Agus Santoso",
    graduationYear: 2021,
    city: "Surabaya",
    profession: "Data Scientist",
    avatar: "https://randomuser.me/api/portraits/men/15.jpg",
    email: "agus.santoso@example.com",
    linkedIn: "linkedin.com/in/agussantoso"
  },
  {
    id: 16,
    name: "Fiona Permata",
    graduationYear: 2018,
    city: "Bandung",
    profession: "Community Manager",
    avatar: "https://randomuser.me/api/portraits/women/16.jpg",
    email: "fiona.permata@example.com"
  },
  {
    id: 17,
    name: "Denny Wibowo",
    graduationYear: 2020,
    city: "Semarang",
    profession: "System Analyst",
    avatar: "https://randomuser.me/api/portraits/men/17.jpg",
    email: "denny.wibowo@example.com",
    linkedIn: "linkedin.com/in/dennywibowo"
  },
  {
    id: 18,
    name: "Anita Sari",
    graduationYear: 2019,
    city: "Jakarta",
    profession: "Quality Assurance",
    avatar: "https://randomuser.me/api/portraits/women/18.jpg",
    email: "anita.sari@example.com"
  },
  {
    id: 19,
    name: "Irwan Setiadi",
    graduationYear: 2021,
    city: "Bogor",
    profession: "IT Support",
    avatar: "https://randomuser.me/api/portraits/men/19.jpg",
    email: "irwan.setiadi@example.com",
    linkedIn: "linkedin.com/in/irwansetiadi"
  },
  {
    id: 20,
    name: "Dian Permatasari",
    graduationYear: 2018,
    city: "Surabaya",
    profession: "Digital Marketer",
    avatar: "https://randomuser.me/api/portraits/women/20.jpg",
    email: "dian.permatasari@example.com"
  }
];

// Get all alumni with pagination
export const getAlumniWithPagination = (
  page: number = 1,
  limit: number = 10,
  search: string = ""
): { data: Alumni[]; total: number; totalPages: number } => {
  let filteredAlumni = [...mockAlumni];
  
  // Apply search filter if provided
  if (search) {
    const searchLower = search.toLowerCase();
    filteredAlumni = filteredAlumni.filter(
      (alumni) =>
        alumni.name.toLowerCase().includes(searchLower) ||
        alumni.city.toLowerCase().includes(searchLower) ||
        alumni.graduationYear.toString().includes(searchLower)
    );
  }

  const total = filteredAlumni.length;
  const totalPages = Math.ceil(total / limit);
  
  // Apply pagination
  const startIndex = (page - 1) * limit;
  const paginatedAlumni = filteredAlumni.slice(startIndex, startIndex + limit);
  
  return {
    data: paginatedAlumni,
    total,
    totalPages
  };
};

// Get alumni by id
export const getAlumniById = (id: number): Alumni | undefined => {
  return mockAlumni.find(alumni => alumni.id === id);
};
