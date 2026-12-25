"use client";

import { useEffect, useRef } from "react";
import { mountPortfolio } from "./mount";
import template from "./template.json";
import { ClientOnly } from "@/components/ui/ClientOnly";
import { ResumeDownloadModal } from "@/components/sections/ResumeDownloadModal";
import { InterviewRequestModal } from "@/components/sections/InterviewRequestModal";
import { FeedbackPopup } from "@/components/sections/FeedbackPopup";
import { AIAssistant } from "@/components/sections/AIAssistant";
import { AISuiteProvider } from "@/components/dashboard/AISuiteProvider";
import { LiveStatsTracker } from "@/hooks/useLiveStats";

// Fixed markup from the approved design. Never interpolate visitor data here.
const markup = { __html: template.html };

export function Portfolio() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const cleanup = mountPortfolio(node);
    return () => {
      cleanup();
      node.innerHTML = template.html;
    };
  }, []);
  return (
    <>
      <link rel="stylesheet" href="/v6/design.css" precedence="v6" />
      <div id="vv6" ref={root} dangerouslySetInnerHTML={markup} />
      <ClientOnly>
        <LiveStatsTracker />
        <AIAssistant />
        <AISuiteProvider />
        <ResumeDownloadModal />
        <InterviewRequestModal />
        <FeedbackPopup />
      </ClientOnly>
    </>
  );
}
