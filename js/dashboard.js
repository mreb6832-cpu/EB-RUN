
/* =========================================
   EB RUN — DASHBOARD
   File: js/dashboard.js
========================================= */

"use strict";

window.EBRun = window.EBRun || {};

EBRun.dashboard = {
    elements: {},

    init() {
        this.cacheElements();
        this.setWelcomeMessage();
        this.loadDashboard();
    },

    cacheElements() {
        this.elements = {
            username: document.querySelector("[data-user-name]"),
            email: document.querySelector("[data-user-email]"),
            distance: document.querySelector("[data-total-distance]"),
            activities: document.querySelector("[data-total-activities]"),
            duration: document.querySelector("[data-total-duration]"),
            calories: document.querySelector("[data-total-calories]"),
            goal: document.querySelector("[data-goal-progress]"),
            recentActivities: document.querySelector("[data-recent-activities]")
        };
    },

    setWelcomeMessage() {
        const hour = new Date().getHours();

        let greeting = "Welcome";

        if (hour < 12) {
            greeting = "Good morning";
        } else if (hour < 18) {
            greeting = "Good afternoon";
        } else {
            greeting = "Good evening";
        }

        const greetingElement = document.querySelector("[data-greeting]");

        if (greetingElement) {
            greetingElement.textContent = greeting;
        }
    },

    async loadDashboard() {
        try {
            const user = await EBRun.auth.getUser();

            if (user) {
                this.updateUser(user);
            }

            // Real activity statistics will be loaded
            // from Supabase after the database is configured.
            this.renderEmptyState();

        } catch (error) {
            console.error("Dashboard loading error:", error);
            EBRun.notify("Could not load dashboard.", "error");
        }
    },

    updateUser(user) {
        const username =
            user.user_metadata?.username ||
            user.email?.split("@")[0] ||
            "Runner";

        if (this.elements.username) {
            this.elements.username.textContent = username;
        }

        if (this.elements.email) {
            this.elements.email.textContent = user.email || "";
        }
    },

    updateStatistics(stats = {}) {
        const values = {
            distance: EBRun.formatDistance(stats.distance || 0),
            activities: stats.activities || 0,
            duration: EBRun.formatDuration(stats.duration || 0),
            calories: Math.round(stats.calories || 0)
        };

        if (this.elements.distance) {
            this.elements.distance.textContent = values.distance;
        }

        if (this.elements.activities) {
            this.elements.activities.textContent = values.activities;
        }

        if (this.elements.duration) {
            this.elements.duration.textContent = values.duration;
        }

        if (this.elements.calories) {
            this.elements.calories.textContent = values.calories;
        }
    },

    updateGoalProgress(completed, target) {
        const progressElement = this.elements.goal;

        if (!progressElement) return;

        const safeTarget = Math.max(0, Number(target) || 0);
        const safeCompleted = Math.max(0, Number(completed) || 0);

        const percentage = safeTarget > 0
            ? Math.min(100, (safeCompleted / safeTarget) * 100)
            : 0;

        progressElement.style.width = `${percentage}%`;
        progressElement.setAttribute(
            "aria-valuenow",
            String(Math.round(percentage))
        );
    },

    renderEmptyState() {
        const container = this.elements.recentActivities;

        if (!container) return;

        container.innerHTML = `
            <div class="empty-state">
                <h3>No activities yet</h3>
                <p>Your running, walking and cycling activities will appear here.</p>
                <a href="activity.html" class="btn btn-primary">
                    Start your first activity
                </a>
            </div>
        `;
    },

    renderActivities(activities = []) {
        const container = this.elements.recentActivities;

        if (!container) return;

        if (!activities.length) {
            this.renderEmptyState();
            return;
        }

        container.replaceChildren();

        activities.forEach(activity => {
            const item = document.createElement("article");
            item.className = "activity-item";

            const title = document.createElement("h3");
            title.textContent = activity.type || "Activity";

            const distance = document.createElement("p");
            distance.textContent = EBRun.formatDistance(activity.distance);

            const duration = document.createElement("p");
            duration.textContent = EBRun.formatDuration(activity.duration);

            item.append(title, distance, duration);
            container.appendChild(item);
        });
    }
};

document.addEventListener("DOMContentLoaded", () => {
    if (document.querySelector("[data-dashboard]")) {
        EBRun.dashboard.init();
    }
});
