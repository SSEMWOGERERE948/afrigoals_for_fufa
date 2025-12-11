"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowRight,
  ArrowLeft,
  Mail,
  Lock,
  Loader2,
  User,
  Building2,
  Globe,
  Check,
} from "lucide-react";
import { register } from "@/core/service";
import { RegisterRequest, UserRole } from "@/types/service";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export default function RegisterPage() {
  const [mounted, setMounted] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<RegisterRequest>({
    email: "",
    password: "",
    role: "club_manager",
    league_name: "",
    club_name: "",
    country: "",
  });

  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalSteps =
    formData.role === "league" ? 3 : formData.role === "club_manager" ? 3 : 2;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Only submit if we're on the last step
    if (currentStep !== totalSteps) {
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const response = await register(formData);

      if (response.success) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));

        const user = response.data.user;

        // role-based routing
        if (user.role === "afrigoals_admin") {
          router.push("/dashboard/admin");
        } else if (user.role === "league") {
          router.push("/dashboard/league-manager");
        } else if (user.role === "club_manager") {
          router.push("/dashboard/club-manager");
        } else {
          throw new Error("Unknown user role");
        }
      }
    } catch (err: any) {
      setError(
        err.response?.data?.error || "Registration failed. Please try again.",
      );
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

  const handleRoleChange = (value: UserRole) => {
    setFormData({
      ...formData,
      role: value,
    });
  };

  const handleNext = () => {
    setError(null);

    // Validation for step 1
    if (currentStep === 1) {
      if (!formData.email || !formData.password) {
        setError("Please fill in all required fields");
        return;
      }
      if (formData.password.length < 8) {
        setError("Password must be at least 8 characters");
        return;
      }
    }

    // Validation for step 2
    if (currentStep === 2) {
      if (!formData.role) {
        setError("Please select an account type");
        return;
      }
    }

    setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    setError(null);
    setCurrentStep(currentStep - 1);
  };

  const canProceed = () => {
    if (currentStep === 1) {
      return (
        formData.email && formData.password && formData.password.length >= 8
      );
    }
    if (currentStep === 2) {
      return formData.role;
    }
    if (currentStep === 3) {
      if (formData.role === "league") {
        return formData.league_name && formData.country;
      }
      if (formData.role === "club_manager") {
        return formData.club_name;
      }
    }
    return true;
  };

  // Prevent form submission on Enter key except on last step
  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === "Enter" && currentStep !== totalSteps) {
      e.preventDefault();
      if (canProceed()) {
        handleNext();
      }
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
      <section className="py-[90px] w-full">
        {/* animated blobs - mobile only */}
        <div className="absolute inset-0 lg:hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/40 to-background" />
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

        {/* two column layout */}
        <div className="container mx-auto px-6 relative z-10">
          <div
            className={`max-w-6xl mx-auto transition-all duration-1000 ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
            }`}
          >
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              {/* left column - image */}
              <div className="hidden lg:block relative h-[650px] rounded-2xl overflow-hidden">
                <Image
                  src="/images/footall-register.jpg"
                  alt="African Football Stadium"
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

                {/* overlay content */}
                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                  <div className="inline-block mb-4">
                    <span className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-sm">
                      <span className="w-2 h-2 bg-primary rounded-full mr-2 animate-pulse" />
                      Join the Community
                    </span>
                  </div>

                  <h2 className="text-4xl font-bold mb-3">
                    Manage Your Team,
                    <br />
                    <span className="text-primary">Shape the Future</span>
                  </h2>

                  <p className="text-white/80 text-lg mb-6">
                    Connect with leagues, clubs, and players across Africa.
                    Track performance, manage matches, and celebrate the
                    beautiful game.
                  </p>

                  {/* Registration flow info */}
                  <div className="space-y-3 text-sm">
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Building2 className="w-3 h-3 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-white">
                          Club Managers
                        </p>
                        <p className="text-white/70">
                          Create your club and wait for league invitations
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Building2 className="w-3 h-3 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-white">
                          League Admins
                        </p>
                        <p className="text-white/70">
                          Create your league and invite clubs to join
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* right column - form */}
              <div className="relative">
                <div className="bg-card/40 backdrop-blur-xl border border-border rounded-2xl p-8 shadow-2xl">
                  {/* header */}
                  <div className="mb-8">
                    <div className="inline-block mb-4">
                      <span className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-sm text-primary">
                        <span className="w-2 h-2 bg-primary rounded-full mr-2 animate-pulse" />
                        Step {currentStep} of {totalSteps}
                      </span>
                    </div>

                    <h1 className="text-3xl md:text-4xl font-bold mb-3">
                      <span className="bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                        Create Your
                      </span>
                      <br />
                      <span className="bg-primary bg-clip-text text-transparent">
                        Afrigoals Account
                      </span>
                    </h1>

                    {/* Stepper */}
                    <div className="flex items-center gap-2 mt-6">
                      {Array.from({ length: totalSteps }).map((_, index) => (
                        <div key={index} className="flex items-center flex-1">
                          <div
                            className={`h-2 rounded-full flex-1 transition-all duration-300 ${
                              index + 1 <= currentStep
                                ? "bg-primary"
                                : "bg-muted"
                            }`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* form */}
                  <form
                    onSubmit={handleSubmit}
                    onKeyDown={handleKeyDown}
                    className="space-y-6"
                  >
                    {/* error message */}
                    {error && (
                      <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-lg p-3 animate-in fade-in slide-in-from-top-2">
                        {error}
                      </div>
                    )}

                    {/* Step 1: email & password */}
                    {currentStep === 1 && (
                      <div className="space-y-5 animate-in fade-in slide-in-from-right-5 duration-300">
                        <div>
                          <h3 className="text-lg font-semibold mb-1">
                            Account Credentials
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            Let's start with your email and password
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="email" className="text-foreground">
                            Email Address
                          </Label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                            <Input
                              id="email"
                              name="email"
                              type="email"
                              placeholder="you@example.com"
                              value={formData.email}
                              onChange={handleChange}
                              required
                              className="pl-10 bg-background/50 border-border focus:border-primary transition-colors h-12"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="password" className="text-foreground">
                            Password
                          </Label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                            <Input
                              id="password"
                              name="password"
                              type="password"
                              placeholder="Create a strong password"
                              value={formData.password}
                              onChange={handleChange}
                              required
                              minLength={8}
                              className="pl-10 bg-background/50 border-border focus:border-primary transition-colors h-12"
                            />
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Must be at least 8 characters
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Step 2: role Selection */}
                    {currentStep === 2 && (
                      <div className="space-y-5 animate-in fade-in slide-in-from-right-5 duration-300">
                        <div>
                          <h3 className="text-lg font-semibold mb-1">
                            Account Type
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            Choose your role in the platform
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="role" className="text-foreground">
                            Select Your role
                          </Label>
                          <Select
                            value={formData.role}
                            onValueChange={handleRoleChange}
                          >
                            <SelectTrigger className="bg-background/50 border-border focus:border-primary transition-colors h-12">
                              <div className="flex items-center">
                                <User className="w-5 h-5 text-muted-foreground mr-2" />
                                <SelectValue placeholder="Select your role" />
                              </div>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="club_manager">
                                <div className="flex items-center py-2">
                                  <Building2 className="w-4 h-4 mr-3" />
                                  <div>
                                    <div className="font-medium">
                                      Club Manager
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                      Manage your club and players
                                    </div>
                                  </div>
                                </div>
                              </SelectItem>
                              <SelectItem value="league">
                                <div className="flex items-center py-2">
                                  <Building2 className="w-4 h-4 mr-3" />
                                  <div>
                                    <div className="font-medium">
                                      League Administrator
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                      Organize leagues and invite clubs
                                    </div>
                                  </div>
                                </div>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* role description */}
                        <div className="bg-muted/40 rounded-lg p-4 border border-border">
                          {formData.role === "club_manager" && (
                            <div className="flex gap-3">
                              <Building2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                              <div>
                                <p className="font-medium text-sm mb-1">
                                  Club Manager
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  You'll create your club and can manage
                                  players, formations, and match events. League
                                  administrators will invite you to join their
                                  leagues.
                                </p>
                              </div>
                            </div>
                          )}
                          {formData.role === "league" && (
                            <div className="flex gap-3">
                              <Building2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                              <div>
                                <p className="font-medium text-sm mb-1">
                                  League Administrator
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  You'll create and manage your league, invite
                                  clubs to participate, and organize matches and
                                  competitions.
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Step 3: role-specific information */}
                    {currentStep === 3 && (
                      <div className="space-y-5 animate-in fade-in slide-in-from-right-5 duration-300">
                        {formData.role === "league" && (
                          <>
                            <div>
                              <h3 className="text-lg font-semibold mb-1">
                                League Details
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                Tell us about your league
                              </p>
                            </div>

                            <div className="space-y-2">
                              <Label
                                htmlFor="league_name"
                                className="text-foreground"
                              >
                                League Name
                              </Label>
                              <div className="relative">
                                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                <Input
                                  id="league_name"
                                  name="league_name"
                                  type="text"
                                  placeholder="e.g., Nigerian Premier League"
                                  value={formData.league_name}
                                  onChange={handleChange}
                                  required
                                  className="pl-10 bg-background/50 border-border focus:border-primary transition-colors h-12"
                                />
                              </div>
                              <p className="text-xs text-muted-foreground">
                                Create your league and invite clubs later
                              </p>
                            </div>

                            <div className="space-y-2">
                              <Label
                                htmlFor="country"
                                className="text-foreground"
                              >
                                Country
                              </Label>
                              <div className="relative">
                                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                <Input
                                  id="country"
                                  name="country"
                                  type="text"
                                  placeholder="e.g., Nigeria"
                                  value={formData.country}
                                  onChange={handleChange}
                                  required
                                  className="pl-10 bg-background/50 border-border focus:border-primary transition-colors h-12"
                                />
                              </div>
                            </div>
                          </>
                        )}

                        {formData.role === "club_manager" && (
                          <>
                            <div>
                              <h3 className="text-lg font-semibold mb-1">
                                Club Details
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                Tell us about your club
                              </p>
                            </div>

                            <div className="space-y-2">
                              <Label
                                htmlFor="club_name"
                                className="text-foreground"
                              >
                                Club Name
                              </Label>
                              <div className="relative">
                                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                <Input
                                  id="club_name"
                                  name="club_name"
                                  type="text"
                                  placeholder="e.g., Enyimba FC"
                                  value={formData.club_name}
                                  onChange={handleChange}
                                  required
                                  className="pl-10 bg-background/50 border-border focus:border-primary transition-colors h-12"
                                />
                              </div>
                              <p className="text-xs text-muted-foreground">
                                Create your club and wait for league invitations
                              </p>
                            </div>

                            <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
                              <div className="flex gap-3">
                                <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                                <div>
                                  <p className="font-medium text-sm mb-1 text-primary">
                                    Next Steps
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    Once registered, you can start adding
                                    players to your club. League administrators
                                    will be able to find and invite your club to
                                    join their competitions.
                                  </p>
                                </div>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    {/* Navigation Buttons */}
                    <div className="flex gap-3 pt-4">
                      {currentStep > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="lg"
                          onClick={handleBack}
                          className="flex-1 border-border text-foreground hover:bg-muted/20 py-6 text-base font-medium rounded-full transition-all duration-300"
                        >
                          <ArrowLeft className="mr-2 w-5 h-5" />
                          Back
                        </Button>
                      )}

                      {currentStep < totalSteps ? (
                        <Button
                          type="button"
                          size="lg"
                          onClick={handleNext}
                          disabled={!canProceed()}
                          className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 py-6 text-base font-medium rounded-full group transition-all duration-300 hover:scale-[1.02] hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Next
                          <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      ) : (
                        <Button
                          type="submit"
                          size="lg"
                          disabled={isLoading || !canProceed()}
                          className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 py-6 text-base font-medium rounded-full group transition-all duration-300 hover:scale-[1.02] hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                              Creating Account...
                            </>
                          ) : (
                            <>
                              Create Account
                              <Check className="ml-2 w-5 h-5 group-hover:scale-110 transition-transform" />
                            </>
                          )}
                        </Button>
                      )}
                    </div>

                    {/* divider */}
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-border"></div>
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-card px-2 text-muted-foreground">
                          Already have an account?
                        </span>
                      </div>
                    </div>

                    {/* sign in link */}
                    <div className="text-center">
                      <Link href="/login">
                        <Button
                          type="button"
                          variant="ghost"
                          className="text-primary hover:text-primary/80 hover:bg-transparent"
                        >
                          Sign In Instead
                        </Button>
                      </Link>
                    </div>
                  </form>
                </div>

                {/* footer text */}
                <p className="text-center text-xs text-muted-foreground mt-6">
                  By creating an account, you agree to our{" "}
                  <Link href="/terms" className="text-primary hover:underline">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy"
                    className="text-primary hover:underline"
                  >
                    Privacy Policy
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
