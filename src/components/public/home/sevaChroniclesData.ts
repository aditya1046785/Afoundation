import type { SevaTabId } from "@/logic/home-media-team";

export interface ChronicleStory {
  location: string;
  frequency: string;
  title: string;
  description: string;
  src: string;
  alt: string;
}

export interface SevaChronicleTab {
  id: SevaTabId;
  label: string;
  stories: ChronicleStory[];
}

export const SEVA_CHRONICLE_TABS: SevaChronicleTab[] = [
  {
    id: "kitchen",
    label: "Magh Mela Kitchens",
    stories: [
      {
        location: "Sangam Ghat Station 3",
        frequency: "Daily Continuous",
        title: "Pre-Sunrise Khichdi Preparation",
        description:
          "3,000 litres of fortified moong dal khichdi prepared under strict hygiene guidelines for morning bathers during Paush Purnima snan.",
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuAcUFsIwdgjHofvXeI7zAsIHylLCAg3ZHdHwML2gdRae_k0kmv6llP6tn548BQS97LqGTmTjKCj_Fm9OEJLJbBCPgW4DuYigOX-M9uXRgDOLkkIG9nkjZ5yfBoAV0VEvZLrRnuSE_CD_yD6IYXyh1tYEIPxwkQk-zked8hPe2vqYa1fic4ECnNwIt8M7W45stJ_r2fJI9nHZ27CM09MmbIPVbzWA7DkbqkFWP--BuyF",
        alt: "Giant stainless steel cauldrons in a massive open air kitchen at Triveni Sangam, volunteers in aprons stirring lentils and vegetables over clean wood fire stoves, steam billowing softly, early dawn light.",
      },
      {
        location: "Daraganj Annakshetra",
        frequency: "Daily Continuous",
        title: "Dignified Pangaat Dining",
        description:
          "No paper waste, no plastic disposable plates. All meals served in traditional brass and stainless utensils, cleansed using ash and hot water.",
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuBDwxqUbKvMCH8E96OA4cPG6q9-JFaMqJjJNx-w_hFaj2QJvqBATniY6_ty_R85bWveTferUubtwMbh18QpMHv69X-WIqueqwKgUoSUHNdgDEd2ny5cP6iL7QbB19bUBM3tePsC9q4MKS5j9mfez0ZtWlRsTawHrRNstzoFdNKSapYdPphKAH10fBMAx4q1Fptz4nwbMBikFQAasGy1Q_RZaneR0XRqbINi9ymtuztX",
        alt: "Nirashray Foundation sevadars handing out stainless steel thalis with rotis, sabzi, and fresh sweets to elderly pilgrims and saints seated respectfully on straw mats in an open shamiana.",
      },
      {
        location: "Arail Ghat Boat Dispatch",
        frequency: "Weekly Outreach",
        title: "Dry Ration Boat Delivery",
        description:
          "Serving secluded hermits and boatmen families situated across remote sandbars along the Yamuna and Ganga confluences.",
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuBnnxmUJHbZ2-f5hbuW1CS2TbZLbnWbXPpKN3-S40BWItSqUjGlOK8dJZ0UBHSZh1o4cIXjSDDdKQiYxtn7kPtyUCBnujICOj6Q5ZwEMZZauu_dbYvWhVLXHXB920MnXvgG3v5uJeTzkY5z5pwwE8J4wzoJ-8nGw8S7SWM0dBTlWERn_rCslc4WZYInmhDqsfoUxtSOsLIgF0wMT4ddjTNlU3EG_ganvotdzdvFrBP5",
        alt: "Stack of sealed ration packs containing wheat flour, rice, mustard oil, and salt being loaded into a seva van for remote river island sadhus who cannot reach the main camp.",
      },
    ],
  },
  {
    id: "classrooms",
    label: "Smart Classrooms",
    stories: [
      {
        location: "Kashi Kendra 02",
        frequency: "Level 2 Coding Class",
        title: "Frontend Web Development",
        description:
          "High-school daughters mastering modern styling and responsive web layouts, creating portfolios to freelance for regional shops.",
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuDqap-HB21bF1K39JA7hRgiBw_O-cqx0pFI7Ev61S41FNDCnKQ-ZqKo2sqWtGl3NAXjd_Q1UvGrzXlqf4198EkYL_OwJ1j8-RVJUxkuCd2D_PEv7Va6nu7To3qL133bYic4qLgRoIpVr3g1-CPiG8soGbQ0KYF2Q1ylgo4yTlgpnwnf5lseEGxW4V3j80ygy0C4HwjYhG1pbb3EcjHpKUXYJHAZxGP9OG3lmXrY-xfO",
        alt: "A dedicated female instructor pointing at a projector screen explaining HTML and CSS concepts to 20 adolescent girls in Varanasi, rural classroom setting with traditional art on the walls.",
      },
      {
        location: "Mirzapur Hub",
        frequency: "IoT & Robotics",
        title: "AgriTech & Sensor Automation",
        description:
          "Applying robotics and coding to practical farming challenges faced by their own parents in the Vindhyan agricultural belt.",
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuBh0H101EH0RG1mH0B5ASZa-H7tjYE29HNgEyEg6ffTtzaQhbgnwSTJtuNLhQ_4LDtCwBEAkgEFKVbzTmYk_poBHV8kJlTN-OlrxctVsfPkWaNxBc8eir-2102NZxzrXJ9B_nkz1LpSah9ApYMb2VI_1tMQZfRqR2Ac6rfJJ18B4LbIpDwCZSWmr00H3IlT5YrVWb9MTh89ItPaLrZGGrzY2Ih_CSzQk0YqAuoM7y-P",
        alt: "Young rural student demonstrating a smart soil moisture sensor she programmed with Arduino, surrounded by proud classmates and her father wearing a turban.",
      },
      {
        location: "Prayagraj Headquarters",
        frequency: "Annual Convocation",
        title: "Laptop Endowment Ceremony",
        description:
          "Top 200 graduating students are gifted permanent personal laptops to support their collegiate degrees and remote livelihood tasks.",
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuCbd-u4MIi3_IvK1RV3K59c8IRrl_YAwmP25w4X3AxWBHOYVicgH2jBRzXZx4N-6TLucYdlPLcKTq7QQlkxqNQAHuRSFVZC1Q_qVmCoLQQeHzwxAofCc5V7k8aw6biybc_oYvmbLSnj1pyMcjeL9ujCGU_5nE0CuIcqUiiCCkNzg9WLqMYzMBz11nA9gfq5njuMlHeNGwbl73wj1dC84HNwUFo6p1q2lp78RmtULgIj",
        alt: "Ceremony where smiling students receive certificates and brand new refurbished laptops in laptop bags, family members clapping proudly in the audience.",
      },
    ],
  },
  {
    id: "rescue",
    label: "Gaushala Rescue Van",
    stories: [
      {
        location: "Emergency Trauma ICU",
        frequency: "Rescue #891",
        title: "National Highway-19 Rescue",
        description:
          "Received via our 24x7 toll-free helpline. Successfully operated for tibial trauma; fully rehabilitated and now resting comfortably.",
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuDZyA6gEcaIhzOGSB9-oi6HWSjr-X0JXWk0iaI44DOavfIpIqgjjYjJ1eKGO4i78BYSdDZe2mVHTnSr9c5pF-1IT3QoyUvLkZTkc51NMIbaLJ6k68fdwC8edobhidCqL7btPjVDHjCsneVVVArE1KwZFIBxrDglez4WfIq1CB5Iz5NvXyP03Hlk7Cq23LRc-ODlamiD4J8SBAp2O52gZiDEhqUk36IKdTKnZ3FMsWH-",
        alt: "Veterinary surgeon carefully examining an injured cow with a limb fracture inside a well-lit medical ward at the gaushala, gentle lighting, spotless environment.",
      },
      {
        location: "Surabhi Sanctuary Grazing Field",
        frequency: "Daily Pastoral Care",
        title: "Open-Paddock Grazing",
        description:
          "No chaining, no confined stalls. All resident cows enjoy 6 hours of natural sunshine and freedom to roam across open meadows daily.",
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuB-vj7_AP57vg1smVu71tRvfKi9IuQ18gmECB27NgdSkXzeTebWqE-ftcRhRjJuaXhcrRKYR9tA0RXqwrBMzOHmvo7J0URHdP1SuR1qVq7NBFTG3YCG4cnntyYQxufPaR2YmUn1BvPBS7ecaxKkNt6oZ24DLLeUOCTSCPtcqiUUk8J9Aey9COGr6QncSXynaMokgOm7GV8JeNAlyz_IHsTeH6N2YGZ2pwDOvanu99yA",
        alt: "A lush green 10-acre pasture where healthy indigenous cows graze peacefully under banyan trees, clean water troughs filled with crystal fresh borewell water.",
      },
      {
        location: "Panchagavya Cottage Unit",
        frequency: "Self-Sustaining Seva",
        title: "Gau-Dhoop & Eco Products",
        description:
          "Empowering local rural women through value-added non-dairy cattle products: chemical-free mosquito repellents, havana cups, and vermicompost.",
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuAxMK_wmKcyBp3gE9kfuyZAy6MMVuPHp0NCPqrQGoV7F_sSfMBWq0boinSZjmS3CZQVhHGvGqpV1s3Xv7zEkIKSGwqabyZzT9uqIwf_4vDw-uXfvD4fvJhDx5H8rZBykpq13hSLHhfk9-UDHzenLtb1Qm9ZAty2BJ5g6pqXM-Uuhm0MQ5qfwGyzAbSKxPUX3hA9_5SFU7PbN0kDIdXZRiH2X4vx9OzvB2Ot9EogNYAW",
        alt: "Women sevadars making eco-friendly organic dhoop batti incense and seed planters from cow dung and ayurvedic herbs, smiling warmly in a sheltered ashram workshop.",
      },
    ],
  },
  {
    id: "temple",
    label: "Vedic Sanskar Sabhas",
    stories: [
      {
        location: "Gramin Devalaya Restoration",
        frequency: "Monthly Anushthan",
        title: "Restoring Dilapidated Temples",
        description:
          "Rebuilding ancient neglected village shrines into vibrant community nodes for evening study circles and Sanskrit hymn recitations.",
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuAXKsIKye-tu6jmkI2lYJdy5l7Ko-QBmoObDfxxOBgbb3reOmWoVBKUj43wxgPNNR7qLUBKC7DJHfCvZwSNS4FwLfN8At-T4KKsM6MOMph60PQEUY5-Hgb0HaVktPJsnDVG1w1zTe4qKrEQSZjP4J8tgCd3IXAddfoHYh-feGinuV0t4-_wq6DHAcE2YEQTlQ-R7xHzNB4HcA7P0t1XNMiUX9ASaBGHKUq5B2emY9kt",
        alt: "Vedic priests and village youth performing a solemn Mahayajna fire ritual with sacred woods, ghee, and mantras in front of a restored stone temple mandapa in a quiet village.",
      },
      {
        location: "Vedic Sanskar Sabhas",
        frequency: "Weekend Batches",
        title: "Bal Sanskar & Gita Path",
        description:
          "Inculcating moral courage, respect for elders, and mental clarity through recitation of timeless Sanskrit texts and character-building stories.",
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuADXF_7dS3NSZzK20SDNog_I5-EVnGT6HDUz_cd3bJgj21P_G52isLnWestPiOcdLu1r6fVmJJeVPMZI26BDLVq_DfQs3qiV9FqX8F2Tvf7IPpFKmb9-It8dkeEscezIEVOHAsh5bVcIrEoqNQ8Y_Ol3p4I__OQSGJz0qz85r9QFHgOGbcqqXPzwB6Hv0QUrNaDwggbaQYMMnpSD9OQ8JNh5eHfmlTgZ3lgRchbWO5X",
        alt: "A circle of children seated on white sheets reciting the Bhagavad Gita slokas guided by an elderly scholar, brass lamps glowing, peaceful devotional ambiance.",
      },
      {
        location: "Triveni Ghat, Prayagraj",
        frequency: "Daily Sandhya Seva",
        title: "Triveni Deep Daan & Aarti",
        description:
          "Facilitating dignified, noise-free, pure traditional river worship honoring Mother Ganga, free of commercial exploitation for pilgrims.",
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuBVuoZVOao9mWcwwc1Z3BIXs55KxNcJfGanApznOw-eB_0Suvv-J3oTkuAroiXozoT7dPhr17mx9rLEi6IFeOoMG3WoL6mKf10nMaIZP0Zi4BiPgkqRj1MPVIGZBpEoSyodh0rNSX-jwb_MqTjosPOQ10zhtZJCuIgQyejz0lwlKe6TWlJhgfshd2oF4ydEjN-zxDsPutGRIpdtpI6Y8zeLhLlhjLCyWq6mzStd3s1V",
        alt: "A tranquil evening Ganga Aarti ceremony arranged by Nirashray volunteers with towering multi-tiered brass oil lamps sending golden reflections across the holy river water.",
      },
    ],
  },
];
