export const ORGANIZATIONS = [
  { name: "Alpha Phi Alpha", colors: ["#000000", "#CFB53B"], type: "fraternity" },
  { name: "Alpha Kappa Alpha", colors: ["#FF69B4", "#228B22"], type: "sorority" },
  { name: "Kappa Alpha Psi", colors: ["#DC143C", "#FFFDD0"], type: "fraternity" },
  { name: "Omega Psi Phi", colors: ["#800080", "#FFD700"], type: "fraternity" },
  { name: "Delta Sigma Theta", colors: ["#DC143C", "#FFFDD0"], type: "sorority" },
  { name: "Phi Beta Sigma", colors: ["#0000CD", "#FFFFFF"], type: "fraternity" },
  { name: "Zeta Phi Beta", colors: ["#0000CD", "#FFFFFF"], type: "sorority" },
  { name: "Sigma Gamma Rho", colors: ["#FFD700", "#0000CD"], type: "sorority" },
  { name: "Iota Phi Theta", colors: ["#8B4513", "#FFD700"], type: "fraternity" },
] as const;

export const PAINTING_TYPES = [
  {
    id: "full-line",
    name: "Full Line Crossing",
    price: 85,
    description: "Everyone in your line, one painting. Gift all members.",
    details: "Entire pledge class in one cinematic painting with all names, chapter, and crossing year. Everyone gets an identical copy.",
  },
  {
    id: "individual",
    name: "Individual Crossing",
    price: 55,
    description: "You in your line. Personal keepsake.",
    details: "A personal painting featuring you in your line with your name, line, and year. Perfect for your dorm or office.",
  },
  {
    id: "org-legacy",
    name: "Org Legacy",
    price: 45,
    description: "Your organization, elevated. Abstract art.",
    details: "Abstract art celebrating your organization's colors and essence. Perfect for personal use or chapter gifting.",
  },
] as const;

export const STYLE_OPTIONS = [
  { id: "cinematic", name: "Cinematic", description: "Warm, dramatic, oil-paint-like", gradient: "gradient-cinematic" },
  { id: "abstract", name: "Abstract", description: "Cool, geometric, modern", gradient: "gradient-abstract" },
  { id: "vintage", name: "Vintage", description: "Warm, heritage, classic", gradient: "gradient-vintage" },
  { id: "elegant", name: "Elegant", description: "Regal, luxe, purple-toned", gradient: "gradient-elegant" },
] as const;

export const FAQ_ITEMS = [
  {
    question: "What if my line has 20+ people?",
    answer: "No problem. You buy one painting, and every line member gets their own high-res copy. One purchase, unlimited reprints.",
  },
  {
    question: "Can I reprint my painting?",
    answer: "Yes. The file is yours forever. Print it as many times as you want, at any size, at any printer. No additional charges.",
  },
  {
    question: "Is this official org merchandise?",
    answer: "No. D9 Studios creates custom art inspired by your crossing experience. We are not licensed by or affiliated with any NPHC organization.",
  },
  {
    question: "What if I want changes to my painting?",
    answer: "Every order includes one free revision. If the style, colors, or layout need adjusting, we'll regenerate it at no extra cost.",
  },
  {
    question: "What's your refund policy?",
    answer: "30-day money-back guarantee, no questions asked. If you're not satisfied after your free revision, we'll refund you in full.",
  },
  {
    question: "How is the art created?",
    answer: "We use Midjourney AI as a starting point, then curate, refine, and personalize each piece. Every painting is reviewed by a human before delivery.",
  },
] as const;

export const PROCESS_STEPS = [
  { step: 1, title: "Provide Details", description: "Tell us about your line, org, and crossing year." },
  { step: 2, title: "Select Style", description: "Choose from Cinematic, Abstract, Vintage, or Elegant." },
  { step: 3, title: "We Create", description: "Our team generates and curates your painting in 48 hours." },
  { step: 4, title: "Download", description: "Receive your high-res 3000x3000px digital file via email." },
  { step: 5, title: "Print & Frame", description: "Print at Costco, Shutterfly, or your local shop. Distribute at probate." },
] as const;
