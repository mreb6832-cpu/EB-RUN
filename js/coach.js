
/* =========================================
   EB RUN — AI RUNNING COACH
   File: js/coach.js
========================================= */

(() => {
  "use strict";

  const Coach = {
    activities: [],

    init() {
      this.bindEvents();
      this.renderWelcome();
    },

    addActivity(activity) {
      if (!activity || !Number.isFinite(Number(activity.distance))) {
        return;
      }

      this.activities.push({
        distance: Number(activity.distance),
        duration: Number(activity.duration) || 0,
        type: activity.type || "running",
        date: new Date().toISOString()
      });
    },

    getSummary() {
      const totalDistance = this.activities.reduce(
        (sum, item) => sum + item.distance,
        0
      );

      const totalDuration = this.activities.reduce(
        (sum, item) => sum + item.duration,
        0
      );

      return {
        activities: this.activities.length,
        totalDistance,
        totalDuration,
        averageDistance: this.activities.length
          ? totalDistance / this.activities.length
          : 0
      };
    },

    generateAdvice() {
      const summary = this.getSummary();

      if (summary.activities === 0) {
        return {
          title: "Let's get started!",
          message:
            "Start with a comfortable walk or run. Focus on building a consistent routine rather than speed.",
          tips: [
            "Begin at a comfortable pace.",
            "Warm up before exercising.",
            "Take breaks whenever needed."
          ]
        };
      }

      if (summary.activities < 3) {
        return {
          title: "Build your routine",
          message:
            "You're getting started. Keep your activities comfortable and give yourself enough recovery time.",
          tips: [
            "Choose realistic weekly goals.",
            "Stay hydrated.",
            "Allow recovery between harder sessions."
          ]
        };
      }

      if (summary.averageDistance < 3) {
        return {
          title: "Keep building consistency",
          message:
            "You've started building a routine. Gradually increase activity only when you feel comfortable.",
          tips: [
            "Keep a comfortable pace.",
            "Include walking sessions.",
            "Pay attention to how your body feels."
          ]
        };
      }

      return {
        title: "Great consistency!",
        message:
          "You've completed several activities. Maintain a balanced routine and include recovery days.",
        tips: [
          "Alternate easier and more challenging sessions.",
          "Include rest and recovery.",
          "Set a realistic next goal."
        ]
      };
    },

    renderWelcome() {
      const container = document.querySelector(
        "[data-coach-advice]"
      );

      if (!container) return;

      this.renderAdvice(this.generateAdvice());
    },

    renderAdvice(advice) {
      const container = document.querySelector(
        "[data-coach-advice]"
      );

      if (!container) return;

      container.innerHTML = `
        <div class="coach-advice-card">
          <h3>${this.escape(advice.title)}</h3>
          <p>${this.escape(advice.message)}</p>

          <ul>
            ${advice.tips.map(tip => `
              <li>${this.escape(tip)}</li>
            `).join("")}
          </ul>

          <small>
            General fitness guidance — not medical advice.
          </small>
        </div>
      `;
    },

    ask(question) {
      const text = String(question || "").trim();

      if (!text) {
        return "Please enter a question.";
      }

      const normalized = text.toLowerCase();

      const responses = [
        {
          keywords: ["beginner", "start", "new"],
          answer:
            "Start with short, comfortable walking or running sessions. Increase gradually and allow time for recovery."
        },
        {
          keywords: ["pace", "speed", "faster"],
          answer:
            "Build a comfortable and consistent pace first. Include easier sessions and avoid increasing intensity too quickly."
        },
        {
          keywords: ["rest", "recovery", "tired"],
          answer:
            "Recovery is part of training. Consider an easy day or rest when you feel tired."
        },
        {
          keywords: ["goal", "distance", "kilometer"],
          answer:
            "Choose a realistic distance goal based on your current activity level. Track progress gradually."
        },
        {
          keywords: ["water", "hydration", "drink"],
          answer:
            "Drink water regularly, especially around longer activities and warm weather."
        }
      ];

      const match = responses.find(item =>
        item.keywords.some(keyword => normalized.includes(keyword))
      );

      return match
        ? match.answer
        : "I can offer general guidance about running, walking, cycling, recovery and activity goals. For personalized medical guidance, speak with a qualified professional.";
    },

    bindEvents() {
      document.addEventListener(
        "ebrun:activity-finished",
        event => {
          this.addActivity(event.detail);
          this.renderWelcome();
        }
      );

      document.addEventListener("submit", event => {
        const form = event.target.closest("[data-coach-form]");

        if (!form) return;

        event.preventDefault();

        const input = form.querySelector(
          "[name='coach-question']"
        );

        const output = document.querySelector(
          "[data-coach-answer]"
        );

        if (!input || !output) return;

        output.textContent = this.ask(input.value);
        input.value = "";
      });
    },

    escape(value) {
      return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      })[char]);
    }
  };

  window.EBRun = window.EBRun || {};
  window.EBRun.coach = Coach;

  document.addEventListener("DOMContentLoaded", () => {
    Coach.init();
  });

})();
