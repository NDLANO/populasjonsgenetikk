import { Maximize2, Minimize2, SquareArrowOutUpRight } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/design-system/ndla-designsystem-2be42c";

type Props = {
  embeddedLabel: string;
  fullscreenLabel: string;
  exitLabel: string;
  getWindowUrl: () => string;
};

/**
 * Same oppførsel som FullscreenButton i designsystemet, men med eget ikon
 * når appen står i en iframe: der åpnes et nytt vindu, ikke fullskjerm.
 */
export function WindowButton({ embeddedLabel, fullscreenLabel, exitLabel, getWindowUrl }: Props) {
  const [embedded, setEmbedded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const update = () => {
      setEmbedded(window.self !== window.top);
      document.documentElement.toggleAttribute(
        "data-simulator-standalone",
        window.self === window.top,
      );
      setFullscreen(document.fullscreenElement !== null);
    };
    update();
    document.addEventListener("fullscreenchange", update);
    return () => {
      document.removeEventListener("fullscreenchange", update);
      document.documentElement.removeAttribute("data-simulator-standalone");
    };
  }, []);

  const label = embedded ? embeddedLabel : fullscreen ? exitLabel : fullscreenLabel;
  const Icon = embedded ? SquareArrowOutUpRight : fullscreen ? Minimize2 : Maximize2;

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label={label}
      title={label}
      onClick={() => {
        if (window.self !== window.top) {
          window.open(getWindowUrl(), "_blank", "noopener");
        } else if (!document.fullscreenElement) {
          void document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          void document.exitFullscreen?.().catch(() => {});
        }
      }}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}
