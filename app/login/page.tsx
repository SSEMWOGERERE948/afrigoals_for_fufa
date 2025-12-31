"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight, Mail, Lock, Loader2 } from "lucide-react";
import { login } from "@/core/service";
import { LoginRequest, User } from "@/types/service";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<LoginRequest>({
    email: "",
    password: "",
  });

  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await login(formData);
      const payload = (res as any)?.data ?? res;

      console.log("Login raw response:", res);
      console.log("Login payload:", payload);

      const token: string | undefined = payload?.token;
      const user: User | undefined = payload?.user;

      if (!token || !user) {
        throw new Error(
          "Login succeeded but token/user is missing. Check backend response shape.",
        );
      }

      // ✅ Get role directly from user object
      const rawRole = user.role;

      console.log("Raw role from backend:", rawRole);

      // ✅ Normalize role (keep original format, just trim)
      const role = String(rawRole).trim();

      console.log("Normalized role:", role);

      // Store in localStorage
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // ✅ Set cookie with EXACT role from backend (no toLowerCase!)
      document.cookie = `role=${role}; path=/; max-age=86400; SameSite=Strict`;

      console.log("Cookie set with role:", role);

      // ✅ Route based on exact role
      if (role === "afrigoals_admin") {
        router.replace("/dashboard/admin");
      } else if (role === "league" || role === "league_manager") {
        router.replace("/dashboard/league-manager");
      } else if (role === "club_manager") {
        router.replace("/dashboard/club-manager");
      } else {
        // Unknown role - redirect to login
        console.error("Unknown role:", role);
        throw new Error(`Unknown role: ${role}`);
      }

      router.refresh();
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err?.response?.data?.message || err?.message || "Login failed");

      // Clear any partial auth data on error
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      document.cookie = "role=; path=/; max-age=0";
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
      <section className="py-[90px]">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/40 to-background" />

        {/* animated blobs using primary + accent colors */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 opacity-30">
            <div
              className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse"
              style={{ animationDuration: "4s" }}
            />
            <div
              className="absolute bottom-20 right-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-pulse"
              style={{ animationDuration: "6s", animationDelay: "2s" }}
            />
          </div>
        </div>

        {/* content */}
        <div className="container mx-auto px-6 relative z-10">
          <div
            className={`max-w-md mx-auto transition-all duration-1000 ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
            }`}
          >
            {/* card */}
            <div className="bg-card/40 backdrop-blur-xl border border-border rounded-2xl p-8 shadow-2xl">
              {/* header */}
              <div className="text-center mb-8">
                <div className="inline-block mb-4">
                  <span className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-sm text-primary">
                    <span className="w-2 h-2 bg-primary rounded-full mr-2 animate-pulse" />
                    Welcome Back
                  </span>
                </div>

                <h1 className="text-3xl md:text-4xl font-bold mb-3">
                  <span className="bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                    Sign In to
                  </span>
                  <br />
                  <span className="bg-primary bg-clip-text text-transparent">
                    Afrigoals
                  </span>
                </h1>

                <p className="text-muted-foreground text-sm">
                  Continue your football management journey
                </p>
              </div>

              {/* form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* error message */}
                {error && (
                  <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-lg p-3 animate-in fade-in slide-in-from-top-2">
                    {error}
                  </div>
                )}

                {/* email field */}
                <div className="space-y-2">
                  <Label htmlFor="Email" className="text-foreground">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="Email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="pl-10 bg-background/50 border-border focus:border-primary transition-colors"
                    />
                  </div>
                </div>

                {/* password field */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="Password" className="text-foreground">
                      Password
                    </Label>
                    <Link
                      href="/forgot-password"
                      className="text-sm text-primary hover:text-primary/80 transition-colors"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="Password"
                      name="password"
                      type="password"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      className="pl-10 bg-background/50 border-border focus:border-primary transition-colors"
                    />
                  </div>
                </div>

                {/* submit button */}
                <Button
                  type="submit"
                  size="lg"
                  disabled={isLoading}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 py-6 text-base font-medium rounded-full group transition-all duration-300 hover:scale-[1.02] hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>

                {/* divider */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border"></div>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                      New to Afrigoals?
                    </span>
                  </div>
                </div>

                {/* sign up link */}
                <div className="text-center">
                  <Link href="/register">
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      className="w-full border-border text-foreground hover:bg-muted/20 backdrop-blur-sm py-6 text-base font-medium rounded-full transition-all duration-300"
                    >
                      Create an Account
                    </Button>
                  </Link>
                </div>
              </form>
            </div>

            {/* footer text */}
            <p className="text-center text-xs text-muted-foreground mt-6">
              By signing in, you agree to our{" "}
              <Link href="/terms" className="text-primary hover:underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-primary hover:underline">
                Privacy Policy
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
