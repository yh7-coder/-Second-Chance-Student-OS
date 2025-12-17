function getCurrentLang() {
  return localStorage.getItem("preferredLanguage") || "en"
}

function formatDate(date) {
  const lang = getCurrentLang()
  const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" }
  return date.toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US", options)
}

function formatTime(date) {
  const lang = getCurrentLang()
  return date.toLocaleTimeString(lang === "ar" ? "ar-SA" : "en-US", { hour: "2-digit", minute: "2-digit" })
}

function getGreeting() {
  const hour = new Date().getHours()
  const lang = getCurrentLang()
  if (lang === "ar") {
    if (hour < 12) return "صباح الخير"
    if (hour < 18) return "مساء الخير"
    return "مساء الخير"
  } else {
    if (hour < 12) return "Good Morning"
    if (hour < 18) return "Good Afternoon"
    return "Good Evening"
  }
}

function updateCurrentTime() {
  const timeElement = document.getElementById("current-time")
  if (timeElement) {
    const now = new Date()
    timeElement.textContent = `${getGreeting()} - ${formatDate(now)}`
  }
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme")
  const newTheme = currentTheme === "dark" ? "light" : "dark"

  document.documentElement.setAttribute("data-theme", newTheme)
  localStorage.setItem("theme", newTheme)

  const sunIcon = document.getElementById("sunIcon")
  const moonIcon = document.getElementById("moonIcon")

  if (newTheme === "dark") {
    if (sunIcon) sunIcon.style.display = "none"
    if (moonIcon) moonIcon.style.display = "block"
  } else {
    if (sunIcon) sunIcon.style.display = "block"
    if (moonIcon) moonIcon.style.display = "none"
  }
}

function toggleLanguage() {
  const currentLang = getCurrentLang()
  const newLang = currentLang === "en" ? "ar" : "en"
  
  localStorage.setItem("preferredLanguage", newLang)
  
  document.documentElement.lang = newLang
  if (newLang === "ar") {
    document.documentElement.setAttribute("dir", "rtl")
  } else {
    document.documentElement.removeAttribute("dir")
  }

  const langText = document.getElementById("langText")
  if (langText) {
    langText.textContent = newLang.toUpperCase()
  }

  applyTranslations()
  updateCurrentTime()
}

function applyTranslations() {
  const lang = getCurrentLang()
  document.querySelectorAll("[data-translate]").forEach((element) => {
    const key = element.getAttribute("data-translate")
    if (translations && translations[lang] && translations[lang][key]) {
      if (element.tagName === "INPUT" && element.type !== "button" && element.type !== "submit") {
        element.placeholder = translations[lang][key]
      } else {
        element.textContent = translations[lang][key]
      }
    }
  })
}

function toggleMobileMenu() {
  const mobileNav = document.getElementById("mobileNav")
  if (mobileNav) {
    mobileNav.classList.toggle("active")
  }
}

function toggleSidebar() {
  const sidebar = document.getElementById("sidebar")
  if (sidebar) {
    sidebar.classList.toggle("active")
    sidebar.classList.toggle("collapsed")
  }
}

function showNotification(message, type = "success") {
  const notification = document.createElement("div")
  notification.className = "notification"
  notification.style.cssText = `
    position: fixed;
    top: 80px;
    right: 16px;
    background: var(--surface);
    padding: 0.75rem 1rem;
    border-radius: 0.375rem;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 10000;
    border-left: 3px solid ${type === "success" ? "var(--success)" : type === "error" ? "var(--error)" : "var(--info)"};
    font-weight: 500;
    font-size: 0.8125rem;
    color: var(--text);
    max-width: 280px;
  `

  notification.textContent = message
  document.body.appendChild(notification)

  setTimeout(() => {
    notification.style.opacity = "0"
    notification.style.transition = "opacity 0.15s ease"
    setTimeout(() => notification.remove(), 150)
  }, 2500)
}

const storage = {
  get(key) {
    try {
      return JSON.parse(localStorage.getItem(key)) || []
    } catch {
      return []
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value))
  },
  add(key, item) {
    const items = this.get(key)
    items.push({ ...item, id: Date.now(), createdAt: new Date().toISOString() })
    this.set(key, items)
    return items
  },
  getValue(key, defaultValue) {
    try {
      const value = localStorage.getItem(key)
      return value !== null ? value : defaultValue
    } catch {
      return defaultValue
    }
  },
  setValue(key, value) {
    localStorage.setItem(key, value)
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("theme") || "light"
  document.documentElement.setAttribute("data-theme", savedTheme)

  const sunIcon = document.getElementById("sunIcon")
  const moonIcon = document.getElementById("moonIcon")

  if (savedTheme === "dark") {
    if (sunIcon) sunIcon.style.display = "none"
    if (moonIcon) moonIcon.style.display = "block"
  }

  const savedLang = getCurrentLang()
  document.documentElement.lang = savedLang
  
  if (savedLang === "ar") {
    document.documentElement.setAttribute("dir", "rtl")
  }

  const langText = document.getElementById("langText")
  if (langText) {
    langText.textContent = savedLang.toUpperCase()
  }

  applyTranslations()
  updateCurrentTime()
  setInterval(updateCurrentTime, 60000)

  if (!localStorage.getItem("userName")) {
    localStorage.setItem("userName", "Student")
    localStorage.setItem("joinDate", new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }))
  }
})

document.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal") && e.target.classList.contains("active")) {
    e.target.classList.remove("active")
  }
})
