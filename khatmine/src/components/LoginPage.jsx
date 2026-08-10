import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { saveProfile } from "../services/apiService";
import { ArrowLeft } from "lucide-react";

/**
 * LoginPage — Clean, centered, standalone login page.
 * No header, no step indicator, no wizard chrome.
 */

const TEMP_KEY = "khatmine_tempWizardData";

export default function LoginPage({ t = (key) => key }) {
  const { user, signIn, getAuthToken, isMockAuth } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [savingToCloud, setSavingToCloud] = useState(false);

  const handleWizardDataRestore = useCallback(async (tempData) => {
    if (isMockAuth) {
      localStorage.removeItem(TEMP_KEY);
      navigate("/schedule", { replace: true });
      return;
    }

    setSavingToCloud(true);
    setError("");
    try {
      const token = await getAuthToken();
      await saveProfile(
        user.email,
        token,
        user.uid,
        {
          fullName: tempData.kitabName,
          totalPages: parseInt(tempData.totalPages) || 604,
          targetDate: tempData.targetMode === "range" && tempData.dateRange?.end
            ? new Date(tempData.dateRange.end).toISOString().split("T")[0]
            : String(tempData.result?.days || 30) + " days",
          profileType: tempData.profileId,
          currentPage: parseInt(tempData.currentPage) || 0,
          customSlots: tempData.profileId === "custom" && Array.isArray(tempData.customSlots)
            ? tempData.customSlots
            : []
        }
      );
      localStorage.removeItem(TEMP_KEY);
      navigate("/schedule", { replace: true });
    } catch (err) {
      console.error("Failed to save wizard data:", err.message);
      localStorage.removeItem(TEMP_KEY);
      navigate("/schedule", { replace: true });
    } finally {
      setSavingToCloud(false);
    }
  }, [getAuthToken, isMockAuth, navigate, user]);

  useEffect(() => {
    if (!user) return;
    const tempRaw = localStorage.getItem(TEMP_KEY);
    if (tempRaw) {
      try {
        const tempData = JSON.parse(tempRaw);
        handleWizardDataRestore(tempData);
      } catch {
        localStorage.removeItem(TEMP_KEY);
        navigate("/schedule", { replace: true });
      }
    } else {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate, handleWizardDataRestore]);

  const handleSignIn = async () => {
    setLoading(true);
    setError("");
    try {
      await signIn();
    } catch (err) {
      if (err.code === "auth/popup-closed-by-user") {
        setError(t("login_error_cancelled"));
      } else if (err.code === "auth/popup-blocked") {
        setError(t("login_error_blocked"));
      } else {
        setError(t("login_error_generic"));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-standalone">
      <div className="login-card">
        {/* Logo */}
        <div className="login-logo-wrap">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="64" height="64" rx="16" fill="var(--accent-primary)" />
            <path d="M16 20h32M16 32h32M16 44h20" stroke="white" strokeWidth="3" strokeLinecap="round" />
            <circle cx="46" cy="44" r="6" fill="white" fillOpacity="0.3" />
            <path d="M44 44l2 2 3-3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {/* Title */}
        <h1 className="login-standalone-title">
          {isMockAuth ? t("login_title_mock") : t("login_title")}
        </h1>

        {/* Description */}
        <p className="login-standalone-desc">
          {isMockAuth
            ? t("login_desc_mock")
            : t("login_desc")}
        </p>

        {/* Error */}
        {error && <p className="login-standalone-error">{error}</p>}

        {/* Google Sign-In Button */}
        <button
          className="login-standalone-btn"
          onClick={handleSignIn}
          disabled={loading || savingToCloud}
        >
          {savingToCloud ? (
            <>
              <div className="spinner" style={{ width: 18, height: 18 }} />
              {t("login_saving")}
            </>
          ) : loading ? (
            <>
              <div className="spinner" style={{ width: 18, height: 18 }} />
              {t("login_signing")}
            </>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24.01 24.01 0 0 0 0 21.56l7.98-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              {isMockAuth ? t("login_google_mock") : t("login_google")}
            </>
          )}
        </button>

        {/* Footer note */}
        <p className="login-standalone-footer">
          {isMockAuth ? t("login_footer_mock") : t("login_footer")}
        </p>

        <button className="login-back-btn" onClick={() => navigate("/jadwal", { replace: true })}>
          <ArrowLeft size={14} /> {t("login_back")}
        </button>
      </div>
    </div>
  );
}
