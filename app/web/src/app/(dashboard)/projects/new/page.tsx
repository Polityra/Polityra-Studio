"use client";


import Image from "next/image";
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Wand2,
  ArrowLeft,
  Loader2,
  Sparkles,
  Code2,
  Globe,
  BriefcaseBusiness,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils/cn";

const FRAMEWORKS = [
  { label: "Next.js (App Router)", value: "nextjs" },
  { label: "React SPA", value: "react" },
  { label: "Node.js API", value: "node" },
  { label: "Static Site", value: "static" },
];

const BUSINESS_TYPES = [
  { label: "Portfolio / Resume", value: "portfolio" },
  { label: "Business / Company", value: "business" },
  { label: "Landing Page", value: "landing" },
  { label: "Blog", value: "blog" },
  { label: "E-commerce", value: "ecommerce" },
  { label: "Dashboard / SaaS", value: "saas" },
  { label: "Restaurant / Cafe", value: "restaurant" },
  { label: "Custom", value: "custom" },
];

interface CreateProjectResponse {
  data?: {
    id?: string | number;
    projectId?: string | number;
    project?: {
      id?: string | number;
    };
    reservedUrl?: string;
    platformSubdomain?: string;
  };
  error?: {
    code?: string;
    message?: string;
  } | string;
  message?: string;
}

interface SubdomainAvailability {
  subdomain: string;
  available: boolean;
  url: string;
}

const fieldClassName =
  "h-11";

export default function NewProjectPage() {
  const [name, setName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [framework, setFramework] = useState("nextjs");
  const [businessType, setBusinessType] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [availability, setAvailability] = useState<{
    name: string;
    status: "checking" | "available" | "taken" | "error";
    result?: SubdomainAvailability;
  } | null>(null);
  const router = useRouter();

  useEffect(() => {
    const projectName = name.trim();
    if (!projectName) {
      setAvailability(null);
      return;
    }

    const controller = new AbortController();
    setAvailability({ name: projectName, status: "checking" });
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/projects/subdomain-availability?name=${encodeURIComponent(projectName)}`,
          { credentials: "same-origin", cache: "no-store", signal: controller.signal },
        );
        const body = await response.json();
        if (!response.ok) {
          throw new Error(body?.error?.message ?? "Could not check this address.");
        }

        const result = body?.data as SubdomainAvailability | undefined;
        if (
          !result ||
          typeof result.subdomain !== "string" ||
          typeof result.available !== "boolean" ||
          typeof result.url !== "string"
        ) {
          throw new Error("The address availability response was invalid.");
        }
        setAvailability({
          name: projectName,
          status: result.available ? "available" : "taken",
          result,
        });
      } catch (checkError) {
        if (controller.signal.aborted) return;
        console.error("Subdomain availability check failed:", checkError);
        setAvailability({ name: projectName, status: "error" });
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [name]);

  async function handleGenerate() {
    if (!name.trim()) {
      setError("Project name is required.");
      return;
    }

    if (!prompt.trim()) {
      setError("Please describe your website.");
      return;
    }

    setError("");
    setGenerating(true);

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          name: name.trim(),
          prompt: prompt.trim(),
          framework,
          businessType: businessType || null,
        }),
      });

      const result = (await response
        .json()
        .catch(() => null)) as CreateProjectResponse | null;

      if (!response.ok) {
        const apiError = result?.error;

        const message =
          typeof apiError === "string"
            ? apiError
            : apiError?.message ||
              result?.message ||
              (response.status === 401
                ? "Please sign in to create a project."
                : "Failed to create the project. Please try again.");

        setError(message);
        return;
      }

      const projectId =
        result?.data?.project?.id ??
        result?.data?.projectId ??
        result?.data?.id;

      if (projectId !== undefined && projectId !== null) {
        router.push(`/editor/${encodeURIComponent(String(projectId))}`);
      } else {
        router.push("/dashboard/customer");
      }

      router.refresh();
    } catch (err) {
      console.error("Project creation failed:", err);
      setError("Could not connect to the server. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="flex h-[65px] shrink-0 items-center justify-between border-b border-line bg-surface px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="h-9 gap-2 rounded-xl px-3 text-xs font-medium text-muted hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back</span>
          </Button>

          <div className="h-5 w-px bg-line" />

          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-canvas">
            <Image
              src="/images/open-polityra-mark.png"
              alt="Polityra Studio"
              width={1040}
              height={312}
              priority
              className="h-8 w-auto"
            />
            </div>

            <div className="text-sm font-semibold tracking-tight text-ink">
              Polityra <span className="font-medium text-muted">Studio</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 border-l border-line pl-3">
          <span className="h-1.5 w-1.5 rounded-full bg-ok" />
          <span className="text-[10px] font-medium text-muted">
            Project workspace
          </span>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-start justify-center px-4 py-10 sm:px-6 sm:py-14 lg:items-center lg:py-16">
        <div className="w-full max-w-[580px]">
          <div className="mb-7">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.16em] text-cobalt">
              New project
            </p>
            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
              Start with a clear brief.
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-muted">
              Describe the site you want. Polityra will create a starting
              point you can preview and refine.
            </p>
          </div>

          <Card className="overflow-hidden rounded-2xl border-line bg-surface shadow-panel">
            <CardHeader className="border-b border-line px-5 py-5 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cobalt-50">
                  <Globe className="h-4 w-4 text-cobalt" />
                </div>

                <div>
                  <CardTitle className="text-sm font-semibold text-ink">
                    Project details
                  </CardTitle>
                  <CardDescription className="mt-1 text-xs text-muted">
                    Set the basics for this website.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-5 sm:p-7">
              {error && (
                <div
                  role="alert"
                  className="mb-6 flex items-start gap-3 rounded-xl bg-danger-soft p-3.5"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-danger">
                      Unable to create project
                    </p>
                    <p className="mt-1 break-words text-xs leading-5 text-danger">
                      {error}
                    </p>
                  </div>
                </div>
              )}

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void handleGenerate();
                }}
                className="space-y-6"
              >
                {/* Project name */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="name"
                      className="text-xs font-medium text-ink/80"
                    >
                      Project name
                    </label>

                    <span className="text-[10px] text-muted">
                      Required
                    </span>
                  </div>

                  <Input
                    id="name"
                    placeholder="e.g. My Portfolio"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                    disabled={generating}
                    className={cn("h-11 rounded-xl px-3.5 text-[13px]", fieldClassName)}
                  />

                  <p className="text-[11px] leading-5 text-muted">
                    Choose a name that helps you identify this project.
                  </p>
                  {availability?.name === name.trim() && (
                    <p
                      role="status"
                      className={cn(
                        "break-all text-[11px] leading-5",
                        availability.status === "available" &&
                          "text-ok",
                        availability.status === "taken" && "text-warn",
                        (availability.status === "checking" ||
                          availability.status === "error") &&
                          "text-muted",
                      )}
                    >
                      {availability.status === "checking" &&
                        "Checking project address..."}
                      {availability.status === "available" &&
                        `${availability.result?.url} is available`}
                      {availability.status === "taken" &&
                        `${availability.result?.url} is taken. We will assign the next available address automatically.`}
                      {availability.status === "error" &&
                        "Could not check the address right now. Availability is checked again when the project is created."}
                    </p>
                  )}
                </div>

                {/* Website description */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="prompt"
                      className="text-xs font-medium text-ink/80"
                    >
                      Describe your website
                    </label>

                    <span className="text-[10px] text-muted">
                      Required
                    </span>
                  </div>

                  <Textarea
                    id="prompt"
                    placeholder="A modern portfolio for a freelance photographer, featuring a visual gallery, about section, client testimonials, and a contact form..."
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    rows={5}
                    required
                    disabled={generating}
                    className={cn(
                      "min-h-[130px] resize-y rounded-xl px-3.5 py-3 text-[13px] leading-6",
                      fieldClassName,
                    )}
                  />

                  <div className="flex items-start gap-2 rounded-lg border border-line bg-canvas px-3 py-2.5">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cobalt" />
                    <p className="text-[11px] leading-5 text-muted">
                      Include your website&apos;s purpose, preferred style,
                      sections, and important features for better results.
                    </p>
                  </div>
                </div>

                {/* Configuration divider */}
                <div className="flex items-center gap-3 pt-1">
                  <div className="h-px flex-1 bg-line" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                    Configuration
                  </span>
                  <div className="h-px flex-1 bg-line" />
                </div>

                {/* Framework */}
                <div className="space-y-2.5">
                  <label
                    htmlFor="framework"
                    className="flex items-center gap-2 text-xs font-medium text-ink/80"
                  >
                    <Code2 className="h-3.5 w-3.5 text-muted" />
                    Framework
                  </label>

                  <Select
                    label=""
                    options={FRAMEWORKS}
                    value={framework}
                    onValueChange={setFramework}
                  />

                  <p className="text-[11px] leading-5 text-muted">
                    Select the technology you want to use.
                  </p>
                </div>

                {/* Business type */}
                <div className="space-y-2.5">
                  <label
                    htmlFor="businessType"
                    className="flex items-center gap-2 text-xs font-medium text-ink/80"
                  >
                    <BriefcaseBusiness className="h-3.5 w-3.5 text-muted" />
                    Website category
                    <span className="font-normal text-muted">
                      (Optional)
                    </span>
                  </label>

                  <Select
                    label=""
                    options={BUSINESS_TYPES}
                    value={businessType}
                    onValueChange={setBusinessType}
                    placeholder="Choose a category"
                  />

                  <p className="text-[11px] leading-5 text-muted">
                    Helps tailor the generated website to your use case.
                  </p>
                </div>

                {/* Submit */}
                <div className="border-t border-line pt-5">
                  <Button
                    type="submit"
                    size="lg"
                    className="h-11 w-full gap-2 rounded-lg bg-cobalt text-[13px] font-medium text-white transition-colors hover:bg-cobalt-600 active:bg-cobalt-700 disabled:opacity-50"
                    disabled={generating}
                  >
                    {generating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Creating project...
                      </>
                    ) : (
                      <>
                        <Wand2 className="h-4 w-4" />
                        Create project
                      </>
                    )}
                  </Button>

                  <div className="mt-3 flex items-center justify-center gap-2">
                    <CheckCircle2 className="h-3 w-3 text-muted" />
                    <p className="text-center text-[10px] text-muted">
                      You can refine your website after creation.
                    </p>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>

          <p className="mt-6 text-center text-[10px] text-muted/70">
            Polityra Studio <span className="mx-1.5">·</span> Website builder
          </p>
        </div>
      </main>
    </div>
  );
}