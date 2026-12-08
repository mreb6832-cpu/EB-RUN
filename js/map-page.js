
/* EB RUN — MAP PAGE CONTROLLER */

"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const startButton = document.getElementById("start-map-tracking");
    const stopButton = document.getElementById("stop-map-tracking");
    const clearButton = document.getElementById("clear-map-route");
    const locateButton = document.getElementById("locate-me");

    const status = document.getElementById("gps-status");
    const distance = document.getElementById("map-distance");
    const accuracy = document.getElementById("map-accuracy");
    const points = document.getElementById("map-points");

    if (!startButton || !stopButton) return;

    let tracking = false;

    startButton.addEventListener("click", async () => {
        if (tracking) return;

        startButton.disabled = true;
        status.textContent = "Requesting GPS...";

        try {
            await EBRun.gps.requestPermission();

            EBRun.map.clearRoute();

            const started = EBRun.gps.startTracking({
                onPosition(position) {
                    EBRun.map.showUserLocation(position);
                    EBRun.map.addRoutePoint(position);

                    distance.textContent =
                        EBRun.formatDistance(EBRun.gps.getDistance());

                    accuracy.textContent =
                        `${Math.round(position.accuracy)} m`;

                    points.textContent =
                        EBRun.gps.getRoute().length;

                    status.textContent = "GPS Connected";
                },

                onError(message) {
                    status.textContent = "GPS Error";
                    EBRun.notify(message, "error");
                }
            });

            if (!started) {
                throw new Error("Could not start GPS tracking.");
            }

            tracking = true;
            stopButton.disabled = false;
            startButton.textContent = "Tracking...";
            status.textContent = "GPS Connected";

        } catch (error) {
            status.textContent = "GPS Unavailable";
            startButton.disabled = false;
            EBRun.notify(error.message, "error");
        }
    });

    stopButton.addEventListener("click", () => {
        EBRun.gps.stopTracking();

        tracking = false;
        startButton.disabled = false;
        stopButton.disabled = true;
        startButton.textContent = "Start Tracking";

        status.textContent = "Tracking Stopped";
    });

    clearButton.addEventListener("click", () => {
        if (tracking) {
            EBRun.notify("Stop tracking before clearing the route.", "error");
            return;
        }

        EBRun.gps.reset();
        EBRun.map.clearRoute();

        distance.textContent = "0.00 km";
        accuracy.textContent = "--";
        points.textContent = "0";
        status.textContent = "GPS Not Connected";
    });

    locateButton.addEventListener("click", async () => {
        try {
            const position = await EBRun.gps.requestPermission();

            const point = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy
            };

            EBRun.map.showUserLocation(point);
            accuracy.textContent = `${Math.round(point.accuracy)} m`;

        } catch (error) {
            EBRun.notify(error.message, "error");
        }
    });
});
