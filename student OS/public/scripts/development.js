const storage = {
  get: (key) => {
    try {
      return JSON.parse(localStorage.getItem(key)) || []
    } catch {
      return []
    }
  },
}

function getCurrentLang() {
  return localStorage.getItem("preferredLanguage") || "en"
}

function renderMonthlyCalendar() {
  const calendar = document.getElementById("monthlyCalendar")
  if (!calendar) return

  const today = new Date()
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  const completedDays = storage.get("studyStreak").map((s) => new Date(s.date).getDate())

  let html = ""
  for (let day = 1; day <= daysInMonth; day++) {
    const isCompleted = completedDays.includes(day)
    const isToday = day === today.getDate()

    html += `
      <div class="calendar-day ${isCompleted ? "active" : ""}" style="${isToday ? "border: 1px solid var(--primary);" : ""}">
        ${day}
      </div>
    `
  }

  calendar.innerHTML = html
}

document.addEventListener("DOMContentLoaded", () => {
  renderMonthlyCalendar()
})
