
/* =========================================
   EB RUN — GPS ENGINE
   File: js/gps.js
========================================= */

"use strict";

window.EBRun = window.EBRun || {};

EBRun.gps = {
    watchId: null,
    currentPosition: null,
    route: [],
    isTracking: false,

    options: {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 15000
    },

    isSupported() {
        return "geolocation" in navigator;
    },

    requestPermission() {
        if (!this.isSupported()) {
            return Promise.reject(
                new Error("GPS is not supported by this browser.")
            );
        }

        return new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(
                position => resolve(position),
                error => reject(this.handleError(error)),
                this.options
            );
        });
    },

    startTracking(callbacks = {}) {
        if (!this.isSupported()) {
            EBRun.notify("GPS is not supported.", "error");
            return false;
        }

        if (this.isTracking) {
            return true;
        }

        this.route = [];
        this.isTracking = true;

        this.watchId = navigator.geolocation.watchPosition(
            position => {
                const point = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy,
                    altitude: position.coords.altitude,
                    speed: position.coords.speed,
                    timestamp: position.timestamp
                };

                this.currentPosition = point;
                this.route.push(point);

                if (typeof callbacks.onPosition === "function") {
                    callbacks.onPosition(point);
                }
            },

            error => {
                const message = this.handleError(error);

                if (typeof callbacks.onError === "function") {
                    callbacks.onError(message);
                } else {
                    EBRun.notify(message, "error");
                }
            },

            this.options
        );

        return true;
    },

    stopTracking() {
        if (this.watchId !== null) {
            navigator.geolocation.clearWatch(this.watchId);
        }

        this.watchId = null;
        this.isTracking = false;

        return this.getRoute();
    },

    getCurrentPosition() {
        return this.currentPosition;
    },

    getRoute() {
        return [...this.route];
    },

    getDistance() {
        let totalDistance = 0;

        for (let i = 1; i < this.route.length; i++) {
            totalDistance += this.calculateDistance(
                this.route[i - 1],
                this.route[i]
            );
        }

        return totalDistance / 1000;
    },

    calculateDistance(pointA, pointB) {
        const earthRadius = 6371000;

        const toRadians = degrees => degrees * Math.PI / 180;

        const lat1 = toRadians(pointA.latitude);
        const lat2 = toRadians(pointB.latitude);

        const deltaLat = toRadians(
            pointB.latitude - pointA.latitude
        );

        const deltaLon = toRadians(
            pointB.longitude - pointA.longitude
        );

        const a =
            Math.sin(deltaLat / 2) ** 2 +
            Math.cos(lat1) *
            Math.cos(lat2) *
            Math.sin(deltaLon / 2) ** 2;

        const c = 2 * Math.atan2(
            Math.sqrt(a),
            Math.sqrt(1 - a)
        );

        return earthRadius * c;
    },

    handleError(error) {
        switch (error.code) {
            case 1:
                return "Location permission was denied.";

            case 2:
                return "Your current location is unavailable.";

            case 3:
                return "GPS request timed out.";

            default:
                return error.message || "An unknown GPS error occurred.";
        }
    },

    reset() {
        this.stopTracking();
        this.route = [];
        this.currentPosition = null;
    }
};
