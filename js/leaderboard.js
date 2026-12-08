
/* =========================================
   EB RUN — LEADERBOARD SYSTEM
   File: js/leaderboard.js
========================================= */

(() => {
  "use strict";

  const entries = [];

  const Leaderboard = {
    init() {
      this.bindEvents();
      this.render();
    },

    addActivity(data) {
      if (!data || !data.userId) return false;

      const distance = Number(data.distance);

      if (!Number.isFinite(distance) || distance <= 0) {
        return false;
      }

      const activity = {
        id: crypto.randomUUID(),
        userId: String(data.userId),
        name: data.name || "EB RUN Athlete",
        distance,
        type: data.type || "running",
        date: new Date().toISOString()
      };

      entries.push(activity);
      this.render();

      return true;
    },

    getRankings(type = "all") {
      const filtered = type === "all"
        ? entries
        : entries.filter(
            item => item.type.toLowerCase() === type.toLowerCase()
          );

      const rankings = new Map();

      filtered.forEach(activity => {
        const current = rankings.get(activity.userId) || {
          userId: activity.userId,
          name: activity.name,
          distance: 0,
          activities: 0
        };

        current.distance += activity.distance;
        current.activities += 1;

        rankings.set(activity.userId, current);
      });

      return [...rankings.values()]
        .sort((a, b) => b.distance - a.distance)
        .map((item, index) => ({
          ...item,
          rank: index + 1
        }));
    },

    getCurrentUserRank(userId, type = "all") {
      return this.getRankings(type).find(
        item => item.userId === userId
      ) || null;
    },

    render(type = "all") {
      const container = document.querySelector(
        "[data-leaderboard]"
      );

      if (!container) return;

      const rankings = this.getRankings(type);

      if (rankings.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <h3>No rankings yet</h3>
            <p>Complete activities to appear on the leaderboard.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div class="leaderboard-list">
          ${rankings.map(item => `
            <article class="leaderboard-item">
              <span class="leaderboard-rank">
                ${this.getMedal(item.rank)}
              </span>

              <div class="leaderboard-user">
                <strong>${this.escape(item.name)}</strong>
                <small>${item.activities} activities</small>
              </div>

              <div class="leaderboard-distance">
                ${item.distance.toFixed(2)} km
              </div>
            </article>
          `).join("")}
        </div>
      `;
    },

    getMedal(rank) {
      if (rank === 1) return "🥇";
      if (rank === 2) return "🥈";
      if (rank === 3) return "🥉";
      return `#${rank}`;
    },

    bindEvents() {
      document.addEventListener(
        "ebrun:activity-finished",
        event => {
          const activity = event.detail;

          if (!activity) return;

          const user = window.EBRun?.auth?.getUser
            ? window.EBRun.auth.getUser()
            : null;

          if (!user || !user.id) return;

          this.addActivity({
            userId: user.id,
            name:
              user.user_metadata?.full_name ||
              user.email ||
              "EB RUN Athlete",
            distance: activity.distance,
            type: activity.type || "running"
          });
        }
      );

      document.addEventListener("change", event => {
        const selector = event.target.closest(
          "[data-leaderboard-filter]"
        );

        if (!selector) return;

        this.render(selector.value);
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
  window.EBRun.leaderboard = Leaderboard;

  document.addEventListener("DOMContentLoaded", () => {
    Leaderboard.init();
  });

})();
