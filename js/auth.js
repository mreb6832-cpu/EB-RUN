
/* =========================================
   EB RUN — AUTHENTICATION
   File: js/auth.js
========================================= */

"use strict";

window.EBRun = window.EBRun || {};

EBRun.auth = {
    client: null,

    setClient(supabaseClient) {
        this.client = supabaseClient;
    },

    getClient() {
        if (!this.client) {
            throw new Error("Supabase client is not configured.");
        }

        return this.client;
    },

    async signUp({ email, password, username }) {
        try {
            const supabase = this.getClient();

            const { data, error } = await supabase.auth.signUp({
                email: email.trim(),
                password,
                options: {
                    data: {
                        username: username.trim()
                    }
                }
            });

            if (error) throw error;

            return {
                success: true,
                data,
                message: "Account registration started."
            };
        } catch (error) {
            console.error("Sign up error:", error);

            return {
                success: false,
                error: error.message
            };
        }
    },

    async signIn({ email, password }) {
        try {
            const supabase = this.getClient();

            const { data, error } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password
            });

            if (error) throw error;

            return {
                success: true,
                data
            };
        } catch (error) {
            console.error("Login error:", error);

            return {
                success: false,
                error: error.message
            };
        }
    },

    async signOut() {
        try {
            const supabase = this.getClient();
            const { error } = await supabase.auth.signOut();

            if (error) throw error;

            return { success: true };
        } catch (error) {
            console.error("Logout error:", error);

            return {
                success: false,
                error: error.message
            };
        }
    },

    async getUser() {
        try {
            const supabase = this.getClient();
            const { data, error } = await supabase.auth.getUser();

            if (error) throw error;

            return data.user;
        } catch (error) {
            console.error("Get user error:", error);
            return null;
        }
    },

    async getSession() {
        try {
            const supabase = this.getClient();
            const { data, error } = await supabase.auth.getSession();

            if (error) throw error;

            return data.session;
        } catch (error) {
            console.error("Get session error:", error);
            return null;
        }
    },

    async requireAuth(redirectTo = "login.html") {
        const session = await this.getSession();

        if (!session) {
            window.location.href = redirectTo;
            return false;
        }

        return true;
    },

    async redirectIfAuthenticated(redirectTo = "dashboard.html") {
        const session = await this.getSession();

        if (session) {
            window.location.href = redirectTo;
            return true;
        }

        return false;
    },

    onAuthStateChange(callback) {
        const supabase = this.getClient();

        return supabase.auth.onAuthStateChange(
            (event, session) => {
                if (typeof callback === "function") {
                    callback(event, session);
                }
            }
        );
    }
};

/* ---------- FORM HELPERS ---------- */

EBRun.auth.handleLoginForm = async function (form) {
    const email = form.querySelector('[name="email"]')?.value || "";
    const password = form.querySelector('[name="password"]')?.value || "";
    const button = form.querySelector('[type="submit"]');

    if (!email.trim() || !password) {
        EBRun.notify("Please enter your email and password.", "error");
        return;
    }

    EBRun.setButtonLoading(button, true, "Signing in...");

    const result = await EBRun.auth.signIn({
        email,
        password
    });

    EBRun.setButtonLoading(button, false);

    if (!result.success) {
        EBRun.notify(result.error || "Login failed.", "error");
        return;
    }

    EBRun.notify("Login successful!", "success");
    window.location.href = "dashboard.html";
};

EBRun.auth.handleSignupForm = async function (form) {
    const username = form.querySelector('[name="username"]')?.value || "";
    const email = form.querySelector('[name="email"]')?.value || "";
    const password = form.querySelector('[name="password"]')?.value || "";
    const button = form.querySelector('[type="submit"]');

    if (!username.trim() || !email.trim() || !password) {
        EBRun.notify("Please complete all fields.", "error");
        return;
    }

    if (password.length < 8) {
        EBRun.notify("Password must contain at least 8 characters.", "error");
        return;
    }

    EBRun.setButtonLoading(button, true, "Creating account...");

    const result = await EBRun.auth.signUp({
        username,
        email,
        password
    });

    EBRun.setButtonLoading(button, false);

    if (!result.success) {
        EBRun.notify(result.error || "Registration failed.", "error");
        return;
    }

    EBRun.notify(
        "Account created. Check your email if verification is required.",
        "success"
    );
};

/* ---------- LOGOUT BUTTONS ---------- */

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-logout]").forEach(button => {
        button.addEventListener("click", async () => {
            const result = await EBRun.auth.signOut();

            if (result.success) {
                window.location.href = "login.html";
            } else {
                EBRun.notify(result.error || "Could not log out.", "error");
            }
        });
    });
});
