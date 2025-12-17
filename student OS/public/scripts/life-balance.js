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
    items.push({ ...item, id: Date.now(), date: new Date().toISOString() })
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

function logSleep() {
  const hours = Number.parseFloat(document.getElementById("sleepHours").value)
  const quality = document.getElementById("sleepQuality").value
  const lang = getCurrentLang()

  if (!hours || hours < 0 || hours > 12) {
    showNotification(
      lang === "ar" ? "يرجى إدخال ساعات نوم صحيحة (0-12)" : "Please enter valid sleep hours (0-12)",
      "error"
    )
    return
  }

  storage.add("sleepLogs", { hours, quality })
  showNotification(lang === "ar" ? "تم تسجيل النوم" : "Sleep logged", "success")

  renderSleepHistory()
  updateWellnessInsights()
  updateBalanceBars()

  document.getElementById("sleepHours").value = 7
  document.getElementById("sleepQuality").value = "good"
}

function renderSleepHistory() {
  const history = document.getElementById("sleepHistory")
  if (!history) return

  const logs = storage.get("sleepLogs").slice(-7)
  const lang = getCurrentLang()

  if (logs.length === 0) {
    history.innerHTML = `
      <p style="text-align: center; color: var(--text-muted); margin-top: 0.75rem; font-size: 0.75rem;">
        ${lang === "ar" ? "لا توجد سجلات نوم حتى الآن" : "No sleep logs yet"}
      </p>
    `
    return
  }

  const avgHours = (logs.reduce((sum, log) => sum + log.hours, 0) / logs.length).toFixed(1)

  history.innerHTML = `
    <div style="margin-top: 0.75rem; padding: 0.75rem; background: var(--bg-secondary); border-radius: 0.375rem; border-left: 2px solid var(--info);">
      <div style="font-size: 0.6875rem; color: var(--text-muted); margin-bottom: 0.125rem;">
        ${lang === "ar" ? "متوسط 7 أيام" : "7-Day Average"}
      </div>
      <div style="font-size: 1.25rem; font-weight: 700; color: var(--text);">
        ${avgHours} <span style="font-size: 0.75rem; font-weight: 400;">${lang === "ar" ? "ساعات" : "hrs"}</span>
      </div>
    </div>
  `
}

function logActivity() {
  const type = document.getElementById("activityType").value
  const duration = Number.parseInt(document.getElementById("activityDuration").value)
  const lang = getCurrentLang()

  if (!duration || duration < 5) {
    showNotification(
      lang === "ar"
        ? "يرجى إدخال مدة صحيحة (5 دقائق على الأقل)"
        : "Please enter valid duration (at least 5 minutes)",
      "error"
    )
    return
  }

  storage.add("activityLogs", { type, duration })
  showNotification(lang === "ar" ? "تم تسجيل النشاط" : "Activity logged", "success")

  renderActivityHistory()
  updateWellnessInsights()
  updateBalanceBars()

  document.getElementById("activityDuration").value = 30
}

function renderActivityHistory() {
  const history = document.getElementById("activityHistory")
  if (!history) return

  const logs = storage.get("activityLogs").slice(-7)
  const lang = getCurrentLang()

  if (logs.length === 0) {
    history.innerHTML = `
      <p style="text-align: center; color: var(--text-muted); margin-top: 0.75rem; font-size: 0.75rem;">
        ${lang === "ar" ? "لا توجد أنشطة مسجلة حتى الآن" : "No activities logged yet"}
      </p>
    `
    return
  }

  const totalMinutes = logs.reduce((sum, log) => sum + log.duration, 0)

  history.innerHTML = `
    <div style="margin-top: 0.75rem; padding: 0.75rem; background: var(--bg-secondary); border-radius: 0.375rem; border-left: 2px solid var(--success);">
      <div style="font-size: 0.6875rem; color: var(--text-muted); margin-bottom: 0.125rem;">
        ${lang === "ar" ? "هذا الأسبوع" : "This Week"}
      </div>
      <div style="font-size: 1.25rem; font-weight: 700; color: var(--text);">
        ${totalMinutes} <span style="font-size: 0.75rem; font-weight: 400;">${lang === "ar" ? "دقيقة" : "min"}</span>
      </div>
    </div>
  `
}

function updateWellnessInsights() {
  const messages = document.getElementById("wellnessMessages")
  if (!messages) return

  const sleepLogs = storage.get("sleepLogs").slice(-7)
  const activityLogs = storage.get("activityLogs").slice(-7)
  const lang = getCurrentLang()
  const insights = []

  if (sleepLogs.length > 0) {
    const avgSleep = sleepLogs.reduce((sum, log) => sum + log.hours, 0) / sleepLogs.length

    if (avgSleep < 6) {
      insights.push({
        type: "attention",
        message: lang === "ar"
          ? `متوسط نومك ${avgSleep.toFixed(1)} ساعات. حاول الحصول على 7-9 ساعات.`
          : `You're averaging ${avgSleep.toFixed(1)} hours. Aim for 7-9 hours.`
      })
    } else if (avgSleep >= 7 && avgSleep <= 9) {
      insights.push({
        type: "positive",
        message: lang === "ar"
          ? `نوم جيد: ${avgSleep.toFixed(1)} ساعات في المتوسط.`
          : `Good sleep: ${avgSleep.toFixed(1)} hours on average.`
      })
    }
  }

  const weeklyActivity = activityLogs.reduce((sum, log) => sum + log.duration, 0)

  if (weeklyActivity < 150) {
    const remaining = 150 - weeklyActivity
    insights.push({
      type: "neutral",
      message: lang === "ar"
        ? `تحتاج ${remaining} دقيقة أخرى للوصول إلى 150 دقيقة أسبوعياً.`
        : `You need ${remaining} more minutes to reach 150 minutes per week.`
    })
  } else {
    insights.push({
      type: "positive",
      message: lang === "ar"
        ? `أنت تحقق هدف النشاط الأسبوعي.`
        : `You're meeting your weekly activity goal.`
    })
  }

  if (insights.length === 0) {
    insights.push({
      type: "neutral",
      message: lang === "ar"
        ? "ابدأ بتسجيل نومك ونشاطك للحصول على رؤى."
        : "Start logging your sleep and activity for insights."
    })
  }

  messages.innerHTML = insights
    .map((insight) => `
      <div class="wellness-message ${insight.type}">
        ${insight.message}
      </div>
    `)
    .join("")
}

function updateBalanceBars() {
  const sleepLogs = storage.get("sleepLogs").slice(-7)
  const activityLogs = storage.get("activityLogs").slice(-7)

  const sleepScore = sleepLogs.length > 0
    ? Math.min(100, Math.round((sleepLogs.reduce((sum, l) => sum + l.hours, 0) / sleepLogs.length / 8) * 100))
    : 80

  const activityScore = Math.min(100, Math.round((activityLogs.reduce((sum, l) => sum + l.duration, 0) / 150) * 100))

  const studyScore = 75

  const sleepBar = document.getElementById("sleepBar")
  const activityBar = document.getElementById("activityBar")
  const studyBar = document.getElementById("studyBar")

  const sleepPercent = document.getElementById("sleepPercent")
  const activityPercent = document.getElementById("activityPercent")
  const studyPercent = document.getElementById("studyPercent")

  const sleepStatus = document.getElementById("sleepStatus")
  const activityStatus = document.getElementById("activityStatus")
  const studyStatus = document.getElementById("studyStatus")

  if (sleepBar) sleepBar.style.width = sleepScore + "%"
  if (activityBar) activityBar.style.width = activityScore + "%"
  if (studyBar) studyBar.style.width = studyScore + "%"

  if (sleepPercent) sleepPercent.textContent = sleepScore + "%"
  if (activityPercent) activityPercent.textContent = activityScore + "%"
  if (studyPercent) studyPercent.textContent = studyScore + "%"

  const lang = getCurrentLang()

  if (sleepStatus) {
    sleepStatus.className = "balance-status " + (sleepScore >= 80 ? "good" : sleepScore >= 60 ? "warning" : "low")
    sleepStatus.textContent = sleepScore >= 80 ? (lang === "ar" ? "جيد" : "Good") : sleepScore >= 60 ? (lang === "ar" ? "مقبول" : "Fair") : (lang === "ar" ? "منخفض" : "Low")
  }

  if (activityStatus) {
    activityStatus.className = "balance-status " + (activityScore >= 80 ? "good" : activityScore >= 50 ? "warning" : "low")
    activityStatus.textContent = activityScore >= 80 ? (lang === "ar" ? "جيد" : "Good") : activityScore >= 50 ? (lang === "ar" ? "يحتاج تحسين" : "Needs work") : (lang === "ar" ? "منخفض" : "Low")
  }

  if (studyStatus) {
    studyStatus.className = "balance-status " + (studyScore >= 70 ? "good" : studyScore >= 50 ? "warning" : "low")
    studyStatus.textContent = studyScore >= 70 ? (lang === "ar" ? "متوازن" : "Balanced") : (lang === "ar" ? "يحتاج تحسين" : "Needs work")
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderSleepHistory()
  renderActivityHistory()
  updateWellnessInsights()
  updateBalanceBars()
})
