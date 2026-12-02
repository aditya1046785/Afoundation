export interface CrowdfundingCause {
  slug: string;
  title: string;
  story: string;
  image: { src: string; alt: string };
  raised: number;
  goal: number;
  donors: number;
  endDate: string;
  amounts: [number, number, number];
  impact: [string, string, string];
}

// Placeholder campaigns adapted from the former pillar cards. Replace figures and dates before launch.
export const crowdfundingCauses: CrowdfundingCause[] = [
  {
    "slug": "digital-pragya-vidyapeeth",
    "title": "Kanya Shiksha: Bridging the Digital Divide",
    "story": "We empower daughters from marginalized rural families with STEM training, coding, digital accounting, and conversational English.",
    "image": {
      "src": "https://lh3.googleusercontent.com/aida-public/AB6AXuCwmG9lXN80_MPNZ0qd9VA95UH6bkQjXcgic_tw7P6P4Ag6z-4-cawnW7JB0FGS8fYzMdD1CEXSX44s_zj0wvlN3s7u2d1gWdQhstZGU5fOtT9OV8o61pvHDYfJ34wUtgfwiEn6wYACF5g6owsr0EczX42l0lpLv-cTWq8zESLPLI8sdiYxO1tKY3oeADXgcj39c_pObtD7eerVm4M1n7dS7POh7AgfL5wNdYUHFHbK",
      "alt": "A student of Nirashray Foundation Vidyapeeth"
    },
    "raised": 273000,
    "goal": 375000,
    "donors": 182,
    "endDate": "2026-12-31T23:59:59+05:30",
    "amounts": [
      500,
      1500,
      3000
    ],
    "impact": [
      "Support digital learning for a daughter.",
      "Sponsor a digital kit for one student.",
      "Sponsor digital kits for two students."
    ]
  },
  {
    "slug": "surabhi-gauseva",
    "title": "Surabhi Gauseva: Life-Long Sanctuary & Care",
    "story": "We provide a natural sanctuary and veterinary treatment for aged, blind, and injured cattle rescued from highway accidents.",
    "image": {
      "src": "https://lh3.googleusercontent.com/aida-public/AB6AXuA7W9aeg2iYmkwZQ_YQ7vcTF9FljWWWm8xtTB31aifKubMxBsr0B9aMEN4gWrt1kn7WBIbr-JadT8q1WND5aXzh5gV3vTIfMo0AuvJIPXYtrqFjuMogphkjuwvSkMFVngL9KcWTFSaqYUHgQbH8DQzQCd5ve-xt8OjBj-4oEgqBQ4WWcLI1cE8rPMj4s7WpQa1gzx7AUV7IwTKWkeOR6-pAaLTUdqs9hwM2nFm7XKf5",
      "alt": "Veterinarians caring for a rescued calf beside a rural cattle ambulance"
    },
    "raised": 187000,
    "goal": 300000,
    "donors": 170,
    "endDate": "2026-12-12T23:59:59+05:30",
    "amounts": [
      330,
      1100,
      2200
    ],
    "impact": [
      "Pledge one meal daily for an injured calf.",
      "Provide fresh nutritious grass and jaggery.",
      "Support monthly fodder for two rescued cows."
    ]
  },
  {
    "slug": "magh-mela-annakshetra",
    "title": "Magh Mela 24/7 Maha-Bhandara",
    "story": "At the sacred Triveni Sangam, no pilgrim, hermit, or destitute seeker returns hungry. We serve clean, sattvic Mahaprasad around the clock.",
    "image": {
      "src": "https://lh3.googleusercontent.com/aida-public/AB6AXuDlqL1IgNu2ldHcBUm_SGRqjj5Ejs0fpuDXnYDcq9NvRIKSx27CLRVPpFJ_avprE0hlkUCXoWEI0oONz8OdbIwBSLOtQL3B8HcyAnqars51xxfBErSHSGLQ3F1RuCyqopqey2PZYxArf5GrPh27l6OAJen1BIqFNKFEzOc8W27cCJK1HvRR7z09HmVIl3Ep91Z2Rx8CL6hQI39mAfW8Cm-ASfKLeD0ufwOK5rrIpqn5",
      "alt": "Volunteers serving vegetarian meals to seated pilgrims at Sangam"
    },
    "raised": 240000,
    "goal": 500000,
    "donors": 96,
    "endDate": "2027-01-14T23:59:59+05:30",
    "amounts": [
      500,
      2500,
      5000
    ],
    "impact": [
      "Help serve fresh meals at the Sangam.",
      "Sponsor a day’s Bhandara.",
      "Sponsor two days of Bhandara."
    ]
  }
];
