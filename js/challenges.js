
/* =========================================
   EB RUN — CHALLENGES SYSTEM
   File: js/challenges.js
========================================= */

(() => {
  "use strict";

  const challenges = [];
  const participants = [];

  const ChallengeSystem = {
    init() {
      this.bindEvents();
      this.render();
    },

    create(data) {
      if (!data || !data.title || !data.target || !data.type) {
        EBRun.notify?.("Fill in all challenge details.", "error");
        return null;
      }

      const challenge = {
        id: crypto.randomUUID(),
        title: String(data.title).trim(),
        description: data.description || "",
        type: data.type,
        target: Number(data.target),
        unit: data.unit || "km",
        duration: Number(data.duration) || 7,
        createdAt: new Date().toISOString(),
        status: "active"
      };

      if (
        !Number.isFinite(challenge.target) ||
        challenge.target <= 0 ||
        !Number.isFinite(challenge.duration) ||
        challenge.duration <= 0
      ) {
        EBRun.notify?.("Enter valid challenge values.", "error");
        return null;
      }

      challenges.unshift(challenge);
      this.render();

      document.dispatchEvent(
        new CustomEvent("ebrun:challenge-created", {
          detail: challenge
        })
      );

      return challenge;
    },

    join(challengeId, userId = "current-user") {
      const challenge = challenges.find(
        item => item.id === challengeId
      );

      if (!challenge || challenge.status !== "active") {
        EBRun.notify?.("This challenge is unavailable.", "error");
        return false;
      }

      const alreadyJoined = participants.some(
        item =>
          item.challengeId === challengeId &&
          item.userId === userId
      );

      if (alreadyJoined) {
        EBRun.notify?.("You already joined this challenge.", "info");
        return false;
      }

      participants.push({
        id: crypto.randomUUID(),
        challengeId,
        userId,
        progress: 0,
        joinedAt: new Date().toISOString()
      });

      this.render();

      document.dispatchEvent(
        new CustomEvent("ebrun:challenge-joined", {
          detail: { challengeId, userId }
        })
      );

      EBRun.notify?.("You joined the challenge!", "success");
      return true;
    },

    updateProgress(challengeId, amount, userId = "current-user") {
      const participant = participants.find(
        item =>
          item.challengeId === challengeId &&
          item.userId === userId
      );

      const challenge = challenges.find(
        item => item.id === challengeId
      );

      if (!participant || !challenge) return false;

      const value = Number(amount);

      if (!Number.isFinite(value) || value <= 0) {
        return false;
      }

      participant.progress += value;

      const completed =
        participant.progress >= challenge.target;

      if (completed) {
        participant.completedAt = new Date().toISOString();

        document.dispatchEvent(
          new CustomEvent("ebrun:challenge-completed", {
            detail: { challengeId, userId }
          })
        );
      }

      this.render();
      return true;
    },

    getProgress(challengeId, userId = "current-user") {
      const challenge = challenges.find(
        item => item.id === challengeId
      );

      const participant = participants.find(
        item =>
          item.challengeId === challengeId &&
          item.userId === userId
      );

      if (!challenge || !participant) return null;

      return {
        current: participant.progress,
        target: challenge.target,
        percentage: Math.min(
          100,
          (participant.progress / challenge.target) * 100
        ),
        completed: participant.progress >= challenge.target
      };
    },

    getAll() {
      return [...challenges];
    },

    getJoined(userId = "current-user") {
      return participants
        .filter(item => item.userId === userId)
        .map(participant => ({
          ...participant,
          challenge: challenges.find(
            item => item.id === participant.challengeId
          )
        }))
        .filter(item => item.challenge);
    },

    render() {
      const container = document.querySelector(
        "[data-challenges-list]"
      );

      if (!container) return;

      if (challenges.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <h3>No challenges yet</h3>
            <p>New fitness challenges will appear here.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = challenges.map(challenge => {
        const joined = participants.filter(
          item => item.challengeId === challenge.id
        ).length;

        const progress = this.getProgress(challenge.id);

        return `
          <article class="challenge-card">
            <div class="challenge-card__top">
              <span class="challenge-card__type">
                ${this.escape(challenge.type)}
              </span>
              <span class="challenge-card__duration">
                ${challenge.duration} days
              </span>
            </div>

            <h3>${this.escape(challenge.title)}</h3>

            <p>${this.escape(challenge.description)}</p>

            <div class="challenge-card__target">
              <strong>${challenge.target} ${this.escape(challenge.unit)}</strong>
              <span>Target</span>
            </div>

            <p>${joined} participants</p>

            ${
              progress
                ? `
                  <div class="challenge-progress">
                    <div class="challenge-progress__bar">
                      <span style="width: ${progress.percentage}%"></span>
                    </div>
                    <small>
                      ${progress.current.toFixed(2)} /
                      ${progress.target} ${this.escape(challenge.unit)}
                    </small>
                  </div>
                `
                : `
                  <button
                    class="btn btn-primary"
                    data-join-challenge="${challenge.id}">
                    Join Challenge
                  </button>
                `
            }
          </article>
        `;
      }).join("");
    },

    bindEvents() {
      document.addEventListener("click", event => {
        const button = event.target.closest(
          "[data-join-challenge]"
        );

        if (!button) return;

        this.join(button.dataset.joinChallenge);
      });

      document.addEventListener(
        "ebrun:activity-finished",
        event => {
          const activity = event.detail;

          if (!activity || !activity.distance) return;

          const type = activity.type || "running";

          participants.forEach(participant => {
            const challenge = challenges.find(
              item => item.id === participant.challengeId
            );

            if (
              challenge &&
              challenge.type.toLowerCase() === type.toLowerCase()
            ) {
              this.updateProgress(
                challenge.id,
                Number(activity.distance),
                participant.userId
              );
            }
          });
        }
      );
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
  window.EBRun.challenges = ChallengeSystem;

  document.addEventListener("DOMContentLoaded", () => {
    ChallengeSystem.init();
  });

})();
