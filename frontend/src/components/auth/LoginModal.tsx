"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import OtpInput from "react18-input-otp";
import toast from "react-hot-toast";
import { useAuth } from "@/providers/AuthProvider";
import { useCheckOtp, useSendOtp } from "@/lib/services/mutations";
import { toEnglishDigits, toPersianDigits } from "@/lib/utils";
import styles from "./LoginModal.module.css";

const mobileSchema = yup.object({
  mobile: yup
    .string()
    .required("شماره موبایل الزامی است")
    .transform((value) => toEnglishDigits(value).replace(/\D/g, ""))
    .matches(/^09\d{9}$/, "شماره موبایل معتبر نیست"),
});

type MobileForm = yup.InferType<typeof mobileSchema>;

function getErrorMessage(error: unknown): string | undefined {
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message?: string }).message);
  }
  return undefined;
}

export default function LoginModal() {
  const { showLoginModal, closeLoginModal, login } = useAuth();
  const [step, setStep] = useState<"mobile" | "otp">("mobile");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(0);

  const { mutate: sendOtp, isPending: isSendingOtp } = useSendOtp();
  const { mutate: checkOtp, isPending: isCheckingOtp } = useCheckOtp();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<MobileForm>({
    resolver: yupResolver(mobileSchema),
  });

  useEffect(() => {
    if (!showLoginModal) {
      setStep("mobile");
      setMobile("");
      setOtp("");
      setError("");
      setTimer(0);
      reset();
    }
  }, [showLoginModal, reset]);

  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => setTimer((t) => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const onSendOtp = (data: MobileForm) => {
    if (isSendingOtp) return;
    setError("");

    sendOtp(
      { mobile: data.mobile },
      {
        onSuccess: (response) => {
          toast.success(response.data.message);
          if (response.data.code) {
            toast(response.data.code);
          }
          setMobile(data.mobile);
          setStep("otp");
          setTimer(85);
        },
        onError: (err) => {
          setError(getErrorMessage(err) || "خطا در ارسال کد تأیید. دوباره تلاش کنید.");
        },
      }
    );
  };

  const onVerifyOtp = () => {
    if (isCheckingOtp) return;

    const code = toEnglishDigits(otp).replace(/\D/g, "");
    if (code.length !== 6) {
      setError("کد ۶ رقمی را کامل وارد کنید");
      return;
    }

    setError("");
    checkOtp(
      { mobile, code },
      {
        onSuccess: (response) => {
          login(
            response.data.accessToken,
            response.data.refreshToken,
            response.data.user
          );
        },
        onError: (err) => {
          setError(getErrorMessage(err) || "کد وارد شده فاقد اعتبار است");
        },
      }
    );
  };

  const handleResend = () => {
    if (timer > 0 || isSendingOtp) return;

    sendOtp(
      { mobile },
      {
        onSuccess: (response) => {
          toast.success(response.data.message);
          if (response.data.code) {
            toast(response.data.code);
          }
          setTimer(85);
          setOtp("");
          setError("");
        },
        onError: (err) => {
          setError(getErrorMessage(err) || "خطا در ارسال مجدد کد");
        },
      }
    );
  };

  if (!showLoginModal) return null;

  const formatTimer = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${toPersianDigits(m)}:${toPersianDigits(sec.toString().padStart(2, "0"))}`;
  };

  const loading = isSendingOtp || isCheckingOtp;

  return (
    <div className={styles.overlay} onClick={closeLoginModal}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {step === "mobile" ? (
          <>
            <button
              className={styles.closeBtn}
              onClick={closeLoginModal}
              type="button"
            >
              ×
            </button>
            <h2 className={styles.title}>ورود به تورینو</h2>
            <p className={styles.subtitle}>شماره موبایل خود را وارد کنید</p>
            <form className={styles.form} onSubmit={handleSubmit(onSendOtp)}>
              <input
                className={`${styles.input} ${errors.mobile ? styles.inputError : ""}`}
                placeholder="۰۹۱۲****۴۲۵۳"
                dir="ltr"
                inputMode="numeric"
                {...register("mobile")}
              />
              {(errors.mobile || error) && (
                <p className={styles.error}>
                  {errors.mobile?.message || error}
                </p>
              )}
              <button
                className={styles.submitBtn}
                type="submit"
                disabled={loading}
              >
                {loading ? "در حال ارسال..." : "ارسال کد تایید"}
              </button>
            </form>
          </>
        ) : (
          <div className={styles.otpStep}>
            <button
              className={styles.backBtn}
              onClick={() => setStep("mobile")}
              type="button"
              aria-label="بازگشت"
            >
              ←
            </button>
            <h2 className={styles.otpTitle}>کد تایید را وارد کنید.</h2>
            <p className={styles.otpSubtitle}>
              کد تایید به شماره{" "}
              <span className={styles.mobileNumber}>
                {toPersianDigits(mobile.replace(/\D/g, ""))}
              </span>{" "}
              ارسال شد
            </p>
            <OtpInput
              value={otp}
              onChange={setOtp}
              numInputs={6}
              shouldAutoFocus
              isInputNum
              containerStyle={styles.otpContainer}
              inputStyle={{
                width: 44,
                height: 48,
                borderWidth: 1,
                borderStyle: "solid",
                borderColor: "var(--color-border)",
                borderRadius: 8,
                textAlign: "center",
                fontSize: 18,
                fontWeight: 600,
                color: "var(--color-text)",
                background: "var(--color-bg)",
              }}
              focusStyle={{
                borderColor: "var(--color-primary)",
                outline: "none",
              }}
              hasErrored={Boolean(error)}
              errorStyle={{
                borderColor: "var(--color-danger)",
              }}
            />
            {timer > 0 ? (
              <p className={styles.timer}>
                {formatTimer(timer)} تا ارسال مجدد کد
              </p>
            ) : (
              <button
                className={styles.resendBtn}
                onClick={handleResend}
                disabled={loading}
                type="button"
              >
                ارسال مجدد کد
              </button>
            )}
            {error && <p className={styles.otpError}>{error}</p>}
            <button
              className={styles.submitBtn}
              onClick={onVerifyOtp}
              disabled={loading}
              type="button"
            >
              {loading ? "در حال بررسی..." : "ورود به تورینو"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
