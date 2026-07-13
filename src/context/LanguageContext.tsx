import { createContext, useContext, useState, type ReactNode } from 'react'

type Language = 'en' | 'ne'

const labels = {
  en: {
    home: 'Home',
    services: 'Services',
    doctors: 'Doctors',
    bookAppointment: 'Book Appointment',
    enquiry: 'Enquiry',
    contact: 'Contact',
    admin: 'Admin',
    bookNow: 'Book Now',
    callUs: 'Call Us',
    language: 'नेपाली',
  },
  ne: {
    home: 'गृहपृष्ठ',
    services: 'सेवाहरू',
    doctors: 'डाक्टरहरू',
    bookAppointment: 'अपोइन्टमेन्ट बुक',
    enquiry: 'सोधपुछ',
    contact: 'सम्पर्क',
    admin: 'एडमिन',
    bookNow: 'बुक गर्नुहोस्',
    callUs: 'फोन गर्नुहोस्',
    language: 'English',
  },
}

const LanguageContext = createContext({
  language: 'en' as Language,
  t: labels.en,
  toggleLanguage: () => {},
})

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem('language') === 'ne' ? 'ne' : 'en'
    } catch {
      return 'en'
    }
  })

  const toggleLanguage = () => {
    setLanguage((current) => {
      const next = current === 'en' ? 'ne' : 'en'
      try { localStorage.setItem('language', next) } catch {}
      return next
    })
  }

  return (
    <LanguageContext.Provider value={{ language, t: labels[language], toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguage = () => useContext(LanguageContext)
