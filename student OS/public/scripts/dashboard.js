let tasks = []
let timerInterval
let timeLeft = 25 * 60
let isRunning = false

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
  add: function (key, item) {
    const items = this.get(key)
    const newItem = { ...item, id: Date.now(), createdAt: new Date().toISOString() }
    items.push(newItem)
    this.set(key, items)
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

function renderTasks() {
  const tasksList = document.getElementById("tasks-list")
  if (!tasksList) return

  const todayTasks = tasks
    .filter((task) => !task.completed)
    .sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 }
      return priorityOrder[a.priority] - priorityOrder[b.priority]
    })
    .slice(0, 6)

  if (todayTasks.length === 0) {
    const lang = getCurrentLang()
    tasksList.innerHTML = `
      <div style="text-align: center; padding: 1.5rem; color: var(--text-muted);">
        <div style="font-size: 0.9375rem; font-weight: 500; margin-bottom: 0.25rem;">
          ${lang === "ar" ? "لا توجد مهام لليوم" : "No tasks for today"}
        </div>
        <div style="font-size: 0.8125rem;">
          ${lang === "ar" ? "أضف مهمة جديدة للبدء" : "Add a task to get started"}
        </div>
      </div>
    `
    return
  }

  tasksList.innerHTML = todayTasks
    .map((task) => {
      const deadline = new Date(task.deadline)
      const timeString = deadline.toLocaleTimeString(getCurrentLang() === "ar" ? "ar-SA" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })

      return `
        <div class="task-item" data-id="${task.id}">
          <div class="task-checkbox ${task.completed ? "checked" : ""}" onclick="toggleTask(${task.id})"></div>
          <div class="task-content">
            <div class="task-title">${task.title}</div>
            <div class="task-meta">
              <span class="task-priority ${task.priority}">${task.priority}</span>
              <span>${timeString}</span>
            </div>
          </div>
        </div>
      `
    })
    .join("")
}

function toggleTask(id) {
  tasks = tasks.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
  storage.set("tasks", tasks)
  renderTasks()
  updateInsights()

  const completedTask = tasks.find((t) => t.id === id)
  if (completedTask && completedTask.completed) {
    showNotification(getCurrentLang() === "ar" ? "تم إكمال المهمة" : "Task completed", "success")
  }
}

function openAddTaskModal() {
  const modal = document.getElementById("addTaskModal")
  if (modal) {
    modal.classList.add("active")
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(9, 0, 0, 0)
    document.getElementById("taskDeadline").value = tomorrow.toISOString().slice(0, 16)
  }
}

function closeAddTaskModal() {
  const modal = document.getElementById("addTaskModal")
  if (modal) {
    modal.classList.remove("active")
  }
}

function addTask() {
  const title = document.getElementById("taskTitle").value.trim()
  const priority = document.getElementById("taskPriority").value
  const deadline = document.getElementById("taskDeadline").value

  if (!title || !deadline) {
    showNotification(getCurrentLang() === "ar" ? "يرجى ملء جميع الحقول" : "Please fill all fields", "error")
    return
  }

  tasks = storage.add("tasks", {
    title,
    priority,
    deadline,
    completed: false,
  })

  document.getElementById("taskTitle").value = ""
  document.getElementById("taskDeadline").value = ""
  closeAddTaskModal()
  renderTasks()
  updateInsights()

  showNotification(getCurrentLang() === "ar" ? "تمت إضافة المهمة" : "Task added", "success")
}

function refreshTasks() {
  renderTasks()
  showNotification(getCurrentLang() === "ar" ? "تم تحديث المهام" : "Tasks refreshed", "info")
}

function startFocusMode() {
  const modal = document.getElementById("focusModeModal")
  if (modal) {
    modal.classList.add("active")
    updateTimerDisplay()
  }
}

function closeFocusMode() {
  const modal = document.getElementById("focusModeModal")
  if (modal) {
    modal.classList.remove("active")
    if (isRunning) pauseTimer()
  }
}

function startTimer() {
  isRunning = true
  document.getElementById("startBtn").style.display = "none"
  document.getElementById("pauseBtn").style.display = "inline-block"

  timerInterval = setInterval(() => {
    timeLeft--
    updateTimerDisplay()

    if (timeLeft <= 0) {
      pauseTimer()
      showNotification(
        getCurrentLang() === "ar" ? "جلسة التركيز مكتملة" : "Focus session complete",
        "success"
      )
      timeLeft = 25 * 60
      updateTimerDisplay()
    }
  }, 1000)
}

function pauseTimer() {
  isRunning = false
  clearInterval(timerInterval)
  document.getElementById("startBtn").style.display = "inline-block"
  document.getElementById("pauseBtn").style.display = "none"
}

function resetTimer() {
  pauseTimer()
  timeLeft = 25 * 60
  updateTimerDisplay()
  showNotification(getCurrentLang() === "ar" ? "تم إعادة تعيين المؤقت" : "Timer reset", "info")
}

function updateTimerDisplay() {
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const display = document.getElementById("timerDisplay")
  if (display) {
    display.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
  }
}

function updateEnergy() {
  const levels = [25, 50, 75, 100]
  const level = levels[Math.floor(Math.random() * levels.length)]

  const energyFill = document.getElementById("energy-fill")
  const energyLevel = document.getElementById("energy-level")

  if (energyFill) {
    energyFill.style.width = level + "%"
  }

  if (energyLevel) {
    energyLevel.textContent = level + "%"
  }

  showNotification(getCurrentLang() === "ar" ? "تم تحديث مستوى الطاقة" : "Energy level updated", "success")
}

function updateInsights() {
  const insightsList = document.getElementById("insights-list")
  if (!insightsList) return

  const lang = getCurrentLang()
  const completedToday = tasks.filter(
    (t) => t.completed && new Date(t.createdAt).toDateString() === new Date().toDateString()
  ).length

  const insights = []

  if (completedToday >= 3) {
    insights.push(lang === "ar" ? `أكملت ${completedToday} مهام اليوم` : `You completed ${completedToday} tasks today`)
  } else {
    insights.push(lang === "ar" ? "استمر في العمل على مهامك" : "Keep working on your tasks")
  }

  insights.push(lang === "ar" ? "أفضل وقت للدراسة: 9-11 صباحاً" : "Best study time: 9-11 AM")

  const upcomingTasks = tasks.filter((t) => !t.completed).length
  insights.push(lang === "ar" ? `لديك ${upcomingTasks} مهام قادمة` : `You have ${upcomingTasks} upcoming tasks`)

  insightsList.innerHTML = insights
    .map((insight) => `<div class="insight-item">${insight}</div>`)
    .join("")
}

document.addEventListener("DOMContentLoaded", () => {
  tasks = storage.get("tasks")
  renderTasks()
  updateInsights()

  setTimeout(() => {
    const energyFill = document.getElementById("energy-fill")
    if (energyFill) {
      energyFill.style.width = "75%"
    }
  }, 100)

  const streak = storage.get("studyStreak").length || 7
  const streakElement = document.getElementById("streak-number")
  if (streakElement) {
    streakElement.textContent = streak
  }
})

document.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal") && e.target.classList.contains("active")) {
    if (e.target.id === "addTaskModal") {
      closeAddTaskModal()
    } else if (e.target.id === "focusModeModal") {
      closeFocusMode()
    }
  }
})

document.addEventListener("DOMContentLoaded", () => {
  const taskTitleInput = document.getElementById("taskTitle")
  if (taskTitleInput) {
    taskTitleInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        addTask()
      }
    })
  }
})
