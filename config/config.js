
/* =========================================
   EB RUN — APP CONFIGURATION
   File: config/config.js
========================================= */

(() => {
  "use strict";

  window.EBRun = window.EBRun || {};

  const CONFIG = {
    app: {
      name: "EB RUN",
      version: "1.0.0",
      environment: "production",
      website: "https://eb-run.vercel.app"
    },

    theme: {
      background: "#080810",
      purple: "#8B5CF6",
      blue: "#38BDF8",
      mode: "dark"
    },

    features: {
      running: true,
      walking: true,
      cycling: true,
      gpsTracking: true,
      openStreetMap: true,
      statistics: true,
      community: true,
      friends: true,
      challenges: true,
      leaderboard: true,
      aiCoach: true,
      musicControls: true,
      pwa: true
    },

    map: {
      provider: "OpenStreetMap",
      defaultLatitude: 59.3293,
      defaultLongitude: 18.0686,
      defaultZoom: 13,
      tileUrl:
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    },

    activity: {
      autoPause: true,
      autoSave: true,
      gpsAccuracy: 30,
      defaultType: "running",
      supportedTypes: [
        "running",
        "walking",
        "cycling"
      ]
    },

    automation: {
      autoStatistics: true,
      autoGoalProgress: true,
      autoActivityEvents: true,
      notifications: true
    },

    storage: {
      activityHistory: "ebrun_activity_history",
      userPreferences: "ebrun_preferences",
      theme: "ebrun_theme"
    },

    security: {
      requireHttps: true,
      minimumPasswordLength: 8
    }
  };

  window.EBRun.config = Object.freeze(CONFIG);

  console.info(
    `${CONFIG.app.name} v${CONFIG.app.version} initialized.`
  );

})();
