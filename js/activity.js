
/* =========================================
   EB RUN — ACTIVITY ENGINE
   File: js/activity.js
========================================= */

"use strict";

window.EBRun = window.EBRun || {};

EBRun.activity = {
    type: "running",
    status: "idle",
    startTime: null,
    elapsedSeconds: 0,
    timerInterval: null,
    distance: 0,
    calories: 0,
    lastPosition: null,
    totalMovingTime: 0,

    setType(type) {
        const allowed = ["running", "walking", "cycling"];

        if (!allowed.includes(type)) {
            throw new Error("Unsupported activity type.");
        }

        if (this.status !== "idle") {
            EBRun.notify("Stop the current activity first.", "error");
            return false;
        }

        this.type = type;
        return true;
    },

    start() {
        if (this.status === "running") return;

        if (this.status === "paused") {
            this.resume();
            return;
        }

        if (!EBRun.gps.isSupported()) {
            EBRun.notify("GPS is not supported by this browser.", "error");
            return;
        }

        this.status = "running";
        this.startTime = Date.now();
        this.lastPosition = null;

        const started = EBRun.gps.startTracking({
            onPosition: position => this.handlePosition(position),
            onError: message => EBRun.notify(message, "error")
        });

        if (!started) {
            this.status = "idle";
            return;
        }

        this.startTimer();
        EBRun.notify("Activity started!", "success");
        this.updateDisplay();
    },

    pause() {
        if (this.status !== "running") return;

        this.status = "paused";
        this.stopTimer();
        EBRun.gps.stopTracking();
        this.lastPosition = null;

        this.updateDisplay();
        EBRun.notify("Activity paused.");
    },

    resume() {
        if (this.status !== "paused") return;

        this.status = "running";
        this.lastPosition = null;

        EBRun.gps.startTracking({
            onPosition: position => this.handlePosition(position),
            onError: message => EBRun.notify(message, "error")
        });

        this.startTimer();
        this.updateDisplay();
        EBRun.notify("Activity resumed.");
    },

    stop() {
        if (this.status === "idle") return null;

        this.stopTimer();
        EBRun.gps.stopTracking();

        this.status = "idle";
        this.lastPosition = null;

        const result = {
            type: this.type,
            distance: this.distance,
            duration: this.elapsedSeconds,
            calories: this.calories,
            startedAt: this.startTime,
            finishedAt: Date.now(),
            route: EBRun.gps.getRoute()
        };

        this.updateDisplay();
        EBRun.notify("Activity finished!", "success");

        return result;
    },

    reset() {
        this.stopTimer();
        EBRun.gps.reset();

        this.status = "idle";
        this.startTime = null;
        this.elapsedSeconds = 0;
        this.distance = 0;
        this.calories = 0;
        this.lastPosition = null;
        this.totalMovingTime = 0;

        this.updateDisplay();
    },

    startTimer() {
        this.stopTimer();

        this.timerInterval = setInterval(() => {
            this.elapsedSeconds++;
            this.updateDisplay();
        }, 1000);
    },

    stopTimer() {
        if (this.timerInterval !== null) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    },

    handlePosition(position) {
        if (this.status !== "running") return;

        if (this.lastPosition) {
            const meters = EBRun.gps.calculateDistance(
                this.lastPosition,
                position
            );

            // Ignore inaccurate GPS jumps.
            const accuracy = position.accuracy || 100;

            if (accuracy <= 50 && meters < 100) {
                this.distance += meters / 1000;
            }
        }

        this.lastPosition = position;
        this.calculateCalories();
        this.updateDisplay();
    },

    calculateCalories() {
        // Rough estimate only; actual energy use varies.
        const estimatedRates = {
            running: 60,
            walking: 35,
            cycling: 45
        };

        const rate = estimatedRates[this.type] || 35;

        this.calories = Math.round(
            (this.elapsedSeconds / 3600) * rate
        );
    },

    getPace() {
        if (this.distance <= 0) return 0;

        return this.elapsedSeconds / this.distance;
    },

    getSpeed() {
        if (this.elapsedSeconds <= 0) return 0;

        return (this.distance / this.elapsedSeconds) * 3600;
    },

    updateDisplay() {
        const values = {
            distance: EBRun.formatDistance(this.distance),
            duration: EBRun.formatDuration(this.elapsedSeconds),
            pace: EBRun.formatPace(this.getPace()),
            speed: `${this.getSpeed().toFixed(1)} km/h`,
            calories: `${this.calories} kcal`,
            status: this.status
        };

        Object.entries(values).forEach(([key, value]) => {
            document.querySelectorAll(`[data-activity-${key}]`)
                .forEach(element => {
                    element.textContent = value;
                });
        });

        document.querySelectorAll("[data-activity-start]")
            .forEach(button => {
                button.disabled = this.status === "running";
            });

        document.querySelectorAll("[data-activity-pause]")
            .forEach(button => {
                button.disabled = this.status !== "running";
            });
    }
};

/* ---------- ACTIVITY BUTTONS ---------- */

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-activity-type]").forEach(button => {
        button.addEventListener("click", () => {
            EBRun.activity.setType(
                button.dataset.activityType
            );
        });
    });

    document.querySelectorAll("[data-activity-start]").forEach(button => {
        button.addEventListener("click", () => {
            EBRun.activity.start();
        });
    });

    document.querySelectorAll("[data-activity-pause]").forEach(button => {
        button.addEventListener("click", () => {
            EBRun.activity.pause();
        });
    });

    document.querySelectorAll("[data-activity-stop]").forEach(button => {
        button.addEventListener("click", () => {
            const result = EBRun.activity.stop();

            if (result) {
                window.dispatchEvent(
                    new CustomEvent("ebrun:activity-finished", {
                        detail: result
                    })
                );
            }
        });
    });

    document.querySelectorAll("[data-activity-reset]").forEach(button => {
        button.addEventListener("click", () => {
            EBRun.activity.reset();
        });
    });
});
