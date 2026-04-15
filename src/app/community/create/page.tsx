"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useSession } from "@/components/AuthProvider";
import { toast } from "sonner";

const COMMUNITY_POLICIES = [
  "Respect faith and opinions, no personal attacks.",
  "No spam, harmful content, or misinformation.",
  "Content should encourage and build the community.",
];

const GROUP_ICONS = [
  "groups",
  "auto_stories",
  "diversity_1",
  "favorite",
  "church",
  "music_note",
  "school",
  "volunteer_activism",
];

export default function CreateCommunityPage() {
  const { user } = useSession();
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [icon, setIcon] = useState("groups");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [acceptedPolicy, setAcceptedPolicy] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!user) {
      toast.error("Please sign in first");
      return;
    }

    if (!name.trim()) {
      toast.error("Group name is required");
      return;
    }

    if (!acceptedPolicy) {
      toast.error("You need to accept community policies");
      return;
    }

    try {
      setSubmitting(true);
      const response = await fetch("/api/communities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          visibility,
          icon,
          coverImageUrl: coverImageUrl.trim() || null,
          acceptedPolicy: true,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Cannot create group");

      toast.success("Group created");
      router.replace(`/community/${data.id}`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Cannot create group");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface pb-24">
      <div className="mx-auto max-w-3xl px-4 py-8 md:px-8">
        <Link href="/community" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-on-surface-variant hover:text-primary">
          <ArrowLeft size={16} />
          Back to Community Hub
        </Link>

        <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-6 shadow-sm md:p-8">
          <h1 className="font-headline text-3xl font-bold text-primary">Create Group</h1>
          <p className="mt-2 text-on-surface-variant">Choose visibility, icon, and cover image URL.</p>

          <div className="mt-6 space-y-5">
            <div>
              <label className="mb-1 block text-sm font-semibold text-on-surface">Group name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Example: Friday Bible Study"
                className="w-full rounded-xl border border-outline-variant/40 bg-surface px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-on-surface">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Group mission and activities..."
                className="w-full rounded-xl border border-outline-variant/40 bg-surface px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-semibold text-on-surface">Visibility</label>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as "public" | "private")}
                  className="w-full rounded-xl border border-outline-variant/40 bg-surface px-3 py-2 text-sm"
                >
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-on-surface">Cover image URL</label>
                <input
                  value={coverImageUrl}
                  onChange={(e) => setCoverImageUrl(e.target.value)}
                  placeholder="https://example.com/cover.jpg"
                  className="w-full rounded-xl border border-outline-variant/40 bg-surface px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-on-surface">Group icon</label>
              <div className="grid grid-cols-4 gap-2 md:grid-cols-8">
                {GROUP_ICONS.map((iconName) => (
                  <button
                    key={iconName}
                    type="button"
                    onClick={() => setIcon(iconName)}
                    className={`flex h-11 items-center justify-center rounded-lg border ${icon === iconName ? "border-secondary bg-secondary/10 text-secondary" : "border-outline-variant/40 text-on-surface-variant"}`}
                  >
                    <span className="material-symbols-outlined text-base">{iconName}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-surface-container p-4">
            <div className="mb-2 flex items-center gap-2">
              <ShieldCheck size={18} className="text-secondary" />
              <h3 className="font-semibold text-primary">Community policies</h3>
            </div>
            <ul className="space-y-1 text-sm text-on-surface-variant">
              {COMMUNITY_POLICIES.map((rule) => (
                <li key={rule}>- {rule}</li>
              ))}
            </ul>
            <label className="mt-4 flex cursor-pointer items-start gap-2 text-sm text-on-surface">
              <input type="checkbox" checked={acceptedPolicy} onChange={(e) => setAcceptedPolicy(e.target.checked)} className="mt-0.5" />
              <span>I read and agree with community policies.</span>
            </label>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <Link href="/community" className="rounded-xl border border-outline-variant px-4 py-2 text-sm font-semibold">
              Cancel
            </Link>
            <button
              type="button"
              onClick={submit}
              disabled={submitting}
              className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60"
            >
              {submitting ? "Creating..." : "Create group"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
