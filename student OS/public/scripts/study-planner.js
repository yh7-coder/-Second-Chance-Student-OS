const storage = {
  get: (key) => {
    try {
      return JSON.parse(localStorage.getItem(key)) || []
    } catch {
      return []
    }
  },
  set: (key, value) => {
    localStorage.setItem(key, JSON.stringify(value))
  },
  add: (key, item) => {
    const items = storage.get(key)
    items.push({ ...item, id: Date.now(), createdAt: new Date().toISOString() })
    storage.set(key, items)
    return items
  },
}

function getCurrentLang() {
  return localStorage.getItem("preferredLanguage") || "en"
}

function showNotification(message, type = "success") {
  const notification = document.createElement("div")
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

function generateStudyPlan() {
  const time = Number.parseInt(document.getElementById("studyTime").value)
  const energy = document.getElementById("studyEnergy").value
  const type = document.getElementById("studyType").value
  const subject = document.getElementById("studySubject").value || (getCurrentLang() === "ar" ? "الموضوع" : "Subject")

  if (!time || time < 15) {
    showNotification(
      getCurrentLang() === "ar"
        ? "يرجى إدخال وقت صالح (15 دقيقة على الأقل)"
        : "Please enter valid time (at least 15 minutes)",
      "error"
    )
    return
  }

  const planContent = document.getElementById("planContent")
  const resultsSection = document.getElementById("studyPlanResults")
  const lang = getCurrentLang()

  const sessions = []

  if (energy === "high") {
    const sessionLength = 50
    const breakLength = 10
    const numSessions = Math.floor(time / (sessionLength + breakLength))

    for (let i = 0; i < numSessions; i++) {
      sessions.push({
        type: "focus",
        duration: sessionLength,
        activity: type === "new"
          ? (lang === "ar" ? "تعلم نشط" : "Active Learning")
          : type === "review"
            ? (lang === "ar" ? "استدعاء نشط" : "Active Recall")
            : (lang === "ar" ? "حل المسائل" : "Problem Solving"),
      })
      if (i < numSessions - 1) {
        sessions.push({
          type: "break",
          duration: breakLength,
          activity: lang === "ar" ? "استراحة قصيرة" : "Short Break",
        })
      }
    }
  } else if (energy === "medium") {
    const sessionLength = 25
    const breakLength = 5
    const numSessions = Math.floor(time / (sessionLength + breakLength))

    for (let i = 0; i < numSessions; i++) {
      sessions.push({
        type: "focus",
        duration: sessionLength,
        activity: lang === "ar" ? "جلسة بومودورو" : "Pomodoro Session",
      })
      if (i < numSessions - 1) {
        sessions.push({
          type: "break",
          duration: breakLength,
          activity: lang === "ar" ? "استراحة سريعة" : "Quick Break",
        })
      }
    }
  } else {
    const sessionLength = 20
    const breakLength = 10
    const numSessions = Math.floor(time / (sessionLength + breakLength))

    for (let i = 0; i < numSessions; i++) {
      sessions.push({
        type: "focus",
        duration: sessionLength,
        activity: lang === "ar" ? "مراجعة خفيفة" : "Light Review",
      })
      if (i < numSessions - 1) {
        sessions.push({
          type: "break",
          duration: breakLength,
          activity: lang === "ar" ? "استراحة أطول" : "Longer Break",
        })
      }
    }
  }

  let html = `
    <div style="padding: 0.75rem; background: var(--bg-secondary); border-radius: 0.375rem; margin-bottom: 0.75rem;">
      <div style="font-size: 0.9375rem; font-weight: 600; margin-bottom: 0.25rem; color: var(--text);">
        ${lang === "ar" ? "الموضوع: " + subject : "Subject: " + subject}
      </div>
      <div style="font-size: 0.75rem; color: var(--text-muted);">
        ${sessions.filter((s) => s.type === "focus").length} ${lang === "ar" ? "جلسات تركيز" : "focus sessions"} | 
        ${energy === "high" ? (lang === "ar" ? "طاقة عالية" : "High energy") : energy === "medium" ? (lang === "ar" ? "طاقة متوسطة" : "Medium energy") : (lang === "ar" ? "طاقة منخفضة" : "Low energy")}
      </div>
    </div>
  `

  let currentTime = 0
  sessions.forEach((session) => {
    const isBreak = session.type === "break"
    html += `
      <div class="plan-block" style="border-left-color: ${isBreak ? "var(--success)" : "var(--primary)"};">
        <div class="plan-block-time">${currentTime} ${lang === "ar" ? "دقيقة" : "min"}</div>
        <div class="plan-block-title">${session.activity} - ${session.duration} ${lang === "ar" ? "دقيقة" : "min"}</div>
      </div>
    `
    currentTime += session.duration
  })

  planContent.innerHTML = html
  resultsSection.style.display = "block"
  resultsSection.scrollIntoView({ behavior: "smooth", block: "nearest" })

  storage.add("studyPlans", {
    subject,
    time,
    energy,
    type,
    sessions,
  })

  showNotification(lang === "ar" ? "تم إنشاء خطة الدراسة" : "Study plan generated", "success")
  renderUpcomingSessions()
}

function renderUpcomingSessions() {
  const sessionsList = document.getElementById("sessionsList")
  if (!sessionsList) return

  const plans = storage.get("studyPlans").slice(-5).reverse()
  const lang = getCurrentLang()

  if (plans.length === 0) {
    sessionsList.innerHTML = `
      <div style="text-align: center; color: var(--text-muted); padding: 1rem; font-size: 0.8125rem;">
        ${lang === "ar" ? "لا توجد جلسات حتى الآن" : "No sessions yet"}
      </div>
    `
    return
  }

  sessionsList.innerHTML = plans
    .map((plan) => `
      <div class="session-item">
        <div class="session-info">
          <div class="session-subject">${plan.subject}</div>
          <div class="session-time">${plan.time} ${lang === "ar" ? "دقيقة" : "minutes"}</div>
        </div>
        <div class="session-duration">${plan.sessions.filter((s) => s.type === "focus").length} ${lang === "ar" ? "جلسات" : "sessions"}</div>
      </div>
    `)
    .join("")
}

function savePlan() {
  const lang = getCurrentLang()
  showNotification(lang === "ar" ? "تم حفظ الخطة" : "Plan saved", "success")
}

document.addEventListener("DOMContentLoaded", () => {
  renderUpcomingSessions()
})
