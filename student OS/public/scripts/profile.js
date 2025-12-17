function getCurrentLang() {
  return localStorage.getItem("preferredLanguage") || "en"
}

function loadProfile() {
  const stage = localStorage.getItem("academicStage") || "university"
  const year = localStorage.getItem("yearLevel") || "2"
  const capacity = localStorage.getItem("weeklyCapacity") || "medium"
  const focusAreas = JSON.parse(localStorage.getItem("focusAreas") || '["study"]')

  document.getElementById("academicStage").value = stage
  document.getElementById("yearLevel").value = year

  document.querySelectorAll(".capacity-option").forEach((opt) => {
    opt.classList.remove("active")
    if (opt.dataset.value === capacity) {
      opt.classList.add("active")
    }
  })

  document.querySelectorAll(".focus-tag").forEach((tag) => {
    tag.classList.remove("active")
    if (focusAreas.includes(tag.dataset.value)) {
      tag.classList.add("active")
    }
  })

  const joinDate = localStorage.getItem("joinDate") || new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" })
  const totalStudyTime = localStorage.getItem("totalStudyTime") || "0"
  const tasksCompleted = JSON.parse(localStorage.getItem("tasks") || "[]").filter(t => t.completed).length || 0
  const streak = JSON.parse(localStorage.getItem("studyStreak") || "[]").length || 0

  const lang = getCurrentLang()

  document.getElementById("memberSince").textContent = joinDate
  document.getElementById("totalStudyTime").textContent = totalStudyTime + (lang === "ar" ? " ساعة" : " hours")
  document.getElementById("tasksCompleted").textContent = tasksCompleted
  document.getElementById("currentStreak").textContent = streak + (lang === "ar" ? " يوم" : " days")
}

function saveProfile() {
  const stage = document.getElementById("academicStage").value
  const year = document.getElementById("yearLevel").value

  localStorage.setItem("academicStage", stage)
  localStorage.setItem("yearLevel", year)
}

function setCapacity(value) {
  localStorage.setItem("weeklyCapacity", value)
  
  document.querySelectorAll(".capacity-option").forEach((opt) => {
    opt.classList.remove("active")
    if (opt.dataset.value === value) {
      opt.classList.add("active")
    }
  })
}

function toggleFocusTag(element) {
  element.classList.toggle("active")
  
  const activeTags = []
  document.querySelectorAll(".focus-tag.active").forEach((tag) => {
    activeTags.push(tag.dataset.value)
  })
  
  localStorage.setItem("focusAreas", JSON.stringify(activeTags))
}

document.addEventListener("DOMContentLoaded", () => {
  loadProfile()
})
