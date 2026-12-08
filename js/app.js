
/* =========================================
   EB RUN — CORE APPLICATION
   File: js/app.js
========================================= */

"use strict";

window.EBRun = window.EBRun || {};

/* ---------- DOM HELPERS ---------- */

EBRun.select = function (selector, parent = document) {
    return parent.querySelector(selector);
};

EBRun.selectAll = function (selector, parent = document) {
    return [...parent.querySelectorAll(selector)];
};

/* ---------- NOTIFICATION SYSTEM ---------- */

EBRun.notify = function (message, type = "info") {
    let container = document.querySelector(".eb-toast-container");

    if (!container) {
        container = document.createElement("div");
        container.className = "eb-toast-container";

        Object.assign(container.style, {
            position: "fixed",
            top: "20px",
            right: "20px",
            zIndex: "99999",
            display: "flex",
            flexDirection: "column",
            gap: "10px"
        });

        document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `eb-toast eb-toast-${type}`;
    toast.textContent = message;

    Object.assign(toast.style, {
        padding: "14px 20px",
        borderRadius: "12px",
        background: "#17172b",
        color: "#ffffff",
        border: "1px solid #8B5CF6",
        boxShadow: "0 8px 25px rgba(0,0,0,.3)",
        maxWidth: "320px",
        fontSize: "14px"
    });

    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();

        if (!container.children.length) {
            container.remove();
        }
    }, 3500);
};

/* ---------- DASHBOARD SIDEBAR ---------- */

EBRun.initSidebar = function () {
    const menuButton = EBRun.select(".dashboard-menu-btn");
    const sidebar = EBRun.select(".dashboard-sidebar");

    if (!menuButton || !sidebar) return;

    menuButton.addEventListener("click", () => {
        const isOpen = sidebar.classList.toggle("active");

        menuButton.setAttribute(
            "aria-expanded",
            String(isOpen)
        );
    });

    document.addEventListener("click", (event) => {
        if (
            window.innerWidth <= 768 &&
            !sidebar.contains(event.target) &&
            !menuButton.contains(event.target)
        ) {
            sidebar.classList.remove("active");
            menuButton.setAttribute("aria-expanded", "false");
        }
    });
};

/* ---------- ACTIVE NAVIGATION ---------- */

EBRun.setActiveNavigation = function () {
    const currentPage = window.location.pathname
        .split("/")
        .pop()
        .toLowerCase();

    EBRun.selectAll("[data-nav-link]").forEach((link) => {
        const linkPage = link.getAttribute("href")
            ?.split("/")
            .pop()
            .toLowerCase();

        if (linkPage && linkPage === currentPage) {
            link.classList.add("active");
            link.setAttribute("aria-current", "page");
        } else {
            link.classList.remove("active");
            link.removeAttribute("aria-current");
        }
    });
};

/* ---------- FORMAT HELPERS ---------- */

EBRun.formatDistance = function (kilometers) {
    const distance = Number(kilometers);

    if (!Number.isFinite(distance) || distance < 0) {
        return "0.00 km";
    }

    return `${distance.toFixed(2)} km`;
};

EBRun.formatDuration = function (totalSeconds) {
    const seconds = Math.max(0, Math.floor(Number(totalSeconds) || 0));

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return [hours, minutes, remainingSeconds]
        .map(value => String(value).padStart(2, "0"))
        .join(":");
};

EBRun.formatPace = function (secondsPerKm) {
    if (!Number.isFinite(secondsPerKm) || secondsPerKm <= 0) {
        return "--:-- /km";
    }

    const minutes = Math.floor(secondsPerKm / 60);
    const seconds = Math.floor(secondsPerKm % 60);

    return `${minutes}:${String(seconds).padStart(2, "0")} /km`;
};

/* ---------- BUTTON LOADING ---------- */

EBRun.setButtonLoading = function (button, loading, loadingText = "Loading...") {
    if (!button) return;

    if (loading) {
        button.dataset.originalText = button.textContent;
        button.disabled = true;
        button.textContent = loadingText;
    } else {
        button.disabled = false;

        if (button.dataset.originalText) {
            button.textContent = button.dataset.originalText;
            delete button.dataset.originalText;
        }
    }
};

/* ---------- GLOBAL INITIALIZATION ---------- */

document.addEventListener("DOMContentLoaded", () => {
    EBRun.initSidebar();
    EBRun.setActiveNavigation();

    console.log("EB RUN core initialized.");
});
