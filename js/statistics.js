
/* =========================================
   EB RUN — STATISTICS ENGINE
   File: js/statistics.js
========================================= */

"use strict";

window.EBRun = window.EBRun || {};

EBRun.statistics = {
    activities: [],

    init() {
        this.bindEvents();
        this.render();
    },

    bindEvents() {
        window.addEventListener("ebrun:activity-finished", event => {
            this.addActivity(event.detail);
        });
    },

    addActivity(activity) {
        if (!activity || !activity.finishedAt) return;

        const record = {
            id: crypto.randomUUID(),
            type: activity.type || "running",
            distance: Number(activity.distance) || 0,
            duration: Number(activity.duration) || 0,
            calories: Number(activity.calories) || 0,
            startedAt: activity.startedAt,
            finishedAt: activity.finishedAt
        };

        this.activities.unshift(record);
        this.render();

        window.dispatchEvent(
            new CustomEvent("ebrun:statistics-updated", {
                detail: this.getSummary()
            })
        );
    },

    getSummary() {
        return {
            totalActivities: this.activities.length,

            totalDistance: this.activities.reduce(
                (sum, item) => sum + item.distance, 0
            ),

            totalDuration: this.activities.reduce(
                (sum, item) => sum + item.duration, 0
            ),

            totalCalories: this.activities.reduce(
                (sum, item) => sum + item.calories, 0
            )
        };
    },

    getAveragePace() {
        const summary = this.getSummary();

        if (summary.totalDistance <= 0) return 0;

        return summary.totalDuration / summary.totalDistance;
    },

    getAverageSpeed() {
        const summary = this.getSummary();

        if (summary.totalDuration <= 0) return 0;

        return (
            summary.totalDistance /
            summary.totalDuration
        ) * 3600;
    },

    getActivitiesByType(type) {
        return this.activities.filter(
            activity => activity.type === type
        );
    },

    getWeeklySummary() {
        const now = new Date();
        const start = new Date(now);

        start.setDate(now.getDate() - 6);
        start.setHours(0, 0, 0, 0);

        return this.activities.filter(activity => {
            return new Date(activity.finishedAt) >= start;
        });
    },

    render() {
        const summary = this.getSummary();

        this.setValue("[data-stat-distance]",
            EBRun.formatDistance(summary.totalDistance));

        this.setValue("[data-stat-activities]",
            summary.totalActivities);

        this.setValue("[data-stat-duration]",
            EBRun.formatDuration(summary.totalDuration));

        this.setValue("[data-stat-calories]",
            `${Math.round(summary.totalCalories)} kcal`);

        this.setValue("[data-stat-pace]",
            EBRun.formatPace(this.getAveragePace()));

        this.setValue("[data-stat-speed]",
            `${this.getAverageSpeed().toFixed(1)} km/h`);

        this.renderHistory();
    },

    setValue(selector, value) {
        document.querySelectorAll(selector).forEach(element => {
            element.textContent = value;
        });
    },

    renderHistory() {
        const container = document.querySelector(
            "[data-stat-history]"
        );

        if (!container) return;

        container.replaceChildren();

        if (!this.activities.length) {
            const empty = document.createElement("p");
            empty.textContent = "No activities recorded yet.";
            container.appendChild(empty);
            return;
        }

        this.activities.forEach(activity => {
            const card = document.createElement("article");
            card.className = "stat-history-item";

            const title = document.createElement("h3");
            title.textContent =
                activity.type.charAt(0).toUpperCase() +
                activity.type.slice(1);

            const details = document.createElement("p");
            details.textContent =
                `${EBRun.formatDistance(activity.distance)} · ` +
                `${EBRun.formatDuration(activity.duration)} · ` +
                `${Math.round(activity.calories)} kcal`;

            const date = document.createElement("small");
            date.textContent = new Date(
                activity.finishedAt
            ).toLocaleString();

            card.append(title, details, date);
            container.appendChild(card);
        });
    },

    clearLocalHistory() {
        this.activities = [];
        this.render();
    }
};

document.addEventListener("DOMContentLoaded", () => {
    EBRun.statistics.init();
});
