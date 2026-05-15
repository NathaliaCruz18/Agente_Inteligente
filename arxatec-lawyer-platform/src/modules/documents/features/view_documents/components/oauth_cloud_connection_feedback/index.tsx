import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "arxatec-ui";
import ConfettiBoom from "react-confetti-boom";
import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { useDarkmode } from "@/hooks";
import {
  CONFETTI_HEX_WHEN_UI_DARK,
  CONFETTI_HEX_WHEN_UI_LIGHT,
  OAUTH_CLOUD_FEEDBACK_STORAGE_KEY,
} from "./constants";
import type { OauthCloudFeedbackState } from "./types";
import {
  feedbackDescription,
  feedbackTitle,
  parseFeedbackFromSearch,
  stripOAuthParams,
} from "./utils";

export const OauthCloudConnectionFeedback: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDarkMode } = useDarkmode();
  const [feedback, setFeedback] = useState<OauthCloudFeedbackState | null>(
    null
  );
  const open = feedback !== null;

  useLayoutEffect(() => {
    const fromUrl = parseFeedbackFromSearch(location.search);
    if (fromUrl) {
      sessionStorage.setItem(
        OAUTH_CLOUD_FEEDBACK_STORAGE_KEY,
        JSON.stringify(fromUrl)
      );

      const nextSearch = stripOAuthParams(location.search);
      navigate(
        {
          pathname: location.pathname,
          search: nextSearch,
          hash: location.hash,
        },
        { replace: true }
      );
      setFeedback(fromUrl);
      return;
    }

    try {
      const raw = sessionStorage.getItem(OAUTH_CLOUD_FEEDBACK_STORAGE_KEY);
      if (raw) {
        sessionStorage.removeItem(OAUTH_CLOUD_FEEDBACK_STORAGE_KEY);
        setFeedback(JSON.parse(raw) as OauthCloudFeedbackState);
      }
    } catch {
      sessionStorage.removeItem(OAUTH_CLOUD_FEEDBACK_STORAGE_KEY);
    }
  }, [location.pathname, location.search, location.hash, navigate]);

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      sessionStorage.removeItem(OAUTH_CLOUD_FEEDBACK_STORAGE_KEY);
      setFeedback(null);
    }
  };

  const confettiColors = [
    isDarkMode ? CONFETTI_HEX_WHEN_UI_DARK : CONFETTI_HEX_WHEN_UI_LIGHT,
  ];

  const confettiPortal =
    feedback?.kind === "success"
      ? createPortal(
          <div
            className="pointer-events-none fixed inset-0 z-100 flex items-start justify-center pt-[18vh]"
            aria-hidden
          >
            <ConfettiBoom
              shapeSize={4}
              mode="fall"
              particleCount={50}
              colors={confettiColors}
            />
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {confettiPortal}
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="z-110">
          <DialogHeader>
            <DialogTitle>
              {feedback !== null && feedbackTitle(feedback)}
            </DialogTitle>
            <DialogDescription>
              {feedback !== null && feedbackDescription(feedback)}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button size="sm" onClick={() => handleOpenChange(false)}>
              Entendido
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
