export const contactEmail = 'rehandeveloper600@gmail.com'
export const contactWhatsAppNumber = '923426271198'
export const githubUsername = 'rehan-comm'
export const githubProfileUrl = githubUsername ? `https://github.com/${githubUsername}` : ''

export const socialProfiles = [
  { name: 'LinkedIn', icon: 'linkedin', url: 'https://www.linkedin.com/in/muhammad-rehan-dev804/' },
  { name: 'GitHub', icon: 'github', url: githubProfileUrl },
  { name: 'Twitter', icon: 'x', url: 'https://x.com/rehan_code_hub' },
  { name: 'Instagram', icon: 'instagram', url: 'https://www.instagram.com/rehan_gujjar_296/' },
]

const recipeApp = {
  title: 'Recipe App',
  category: 'Recipe Management App',
  description: 'A modern recipe management application built with React, JavaScript, HTML, and Tailwind CSS, allowing users to add, save, search, and organize recipes by category through a clean and user-friendly interface.',
  technologies: ['JSX', 'Tailwind CSS', 'JavaScript', 'React'],
  image: './projectss/recipe-app.webp',
  alt: 'Recipe App interface for browsing and managing recipes',
}

const productivityDashboard = {
  title: 'Productivity Dashboard',
  category: 'Productivity Web Application',
  description: 'An all-in-one dashboard to manage daily tasks, track goals, stay organized, and improve productivity.',
  technologies: ['HTML', 'CSS', 'Javascript', "API"],
  image: './projectss/prodDashboard.webp',
  alt: 'An all-in-one dashboard to manage daily tasks, track goals, stay organized, and improve productivity.',
}

const finTracker = {
  title: 'FinTracker Pro',
  category: 'Finance & Expense Management',
  description: 'A financial tracking application to manage income, record expenses, and monitor personal finances efficiently.',
  technologies: ['HTML', 'CSS', 'Javascript', "Chart JS"],
  image: './projectss/fintracker.webp',
  alt: 'A financial tracking application to manage income, record expenses, and monitor personal finances efficiently.',
}

const codeCampus = {
  title: 'Code Campus',
  category: 'E-Learning Platform',
  description: 'An online learning platform where students can explore courses, develop coding skills, and track their progress through an analytics dashboard.',
  technologies: ['HTML', 'CSS', 'Javascript'],
  image: './projectss/codecampus.webp',
  alt: 'An online learning platform where students can explore courses, develop coding skills, and track their progress through an analytics dashboard.',
}

const schoolWeb = {
  title: 'Smart Orient',
  category: 'Educational Website',
  description: 'A modern school website for The Smart Orients School System, designed to showcase its academic programs, facilities, and school information.',
  technologies: ['HTML', 'CSS', 'Javascript'],
  image: './projectss/schoolweb.webp',
  alt: 'A modern school website for The Smart Orients School System, designed to showcase its academic programs, facilities, and school information.',
}

const perfumeWeb = {
  title: 'Sellora Fragrance',
  category: 'Perfume Website',
  description: 'A modern perfume e-commerce website featuring an elegant interface for exploring fragrance collections and discovering products.',
  technologies: ['HTML', 'CSS', 'Javascript'],
  image: './projectss/perfumeweb.webp',
  alt: 'A modern perfume e-commerce website featuring an elegant interface for exploring fragrance collections and discovering products.',
}

export const projects = [
  { ...recipeApp, id: 'project-1', liveUrl: 'https://recipe-app-nine-tawny.vercel.app/' },
  { ...productivityDashboard, id: 'project-2', liveUrl: 'https://rehan-comm.github.io/Productive-Dashboard/' },
  { ...finTracker, id: 'project-3', liveUrl: 'https://rehan-comm.github.io/Fin-tracker-cohort3-proj/' },
  { ...codeCampus, id: 'project-4', liveUrl: 'https://rehan-comm.github.io/Code-Campus/' },
  { ...schoolWeb, id: 'project-5', liveUrl: 'https://rehan-comm.github.io/The-Smart-Orient-School-System/' },
  { ...perfumeWeb, id: 'project-6', liveUrl: 'https://rehan-comm.github.io/Perfume-Website/' },
  {
    id: 'project-7',
    title: 'Nova',
    category: 'E-commerce Website',
    description: 'A storefront for electronics, clothing, and jewellery where shoppers can browse collections, save favourites, and review their shopping bag.',
    technologies: ['JSX', 'Tailwind CSS', 'JavaScript', 'React'],
    liveUrl: 'https://nova-eosin-five.vercel.app/',
    image: './projectss/nova.png',
    alt: 'Nova storefront homepage displayed on a laptop and a phone',
  },
]
