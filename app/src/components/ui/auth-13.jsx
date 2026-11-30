"use client";

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MotionConfig, motion } from "motion/react";
import { Eye, EyeOff } from "lucide-react";
import { useStore } from "@/lib/store";
import { Alert, Checkbox } from "@/components/kit";
import Logo from "@/components/shadcn-studio/logo";
import { cn } from "@/lib/utils";

// Shared field look: 48px tall, hairline border, teal focus ring
const inputClass =
  "h-12 w-full rounded-lg border border-[#172B2C]/20 bg-white px-4 text-end text-[15px] text-[#172B2C] placeholder:text-[#595959] transition-colors focus:border-[#174B4E] focus:outline-none focus:ring-3 focus:ring-[#174B4E]/15 aria-invalid:border-[#D93E39]";

const DEMO_ACCOUNTS = [
  { email: "sara@hamzetwasl.org", label: "باحثة عن عمل" },
  { email: "omar@hamzetwasl.org", label: "متطوع" },
  { email: "hr@nouran.tech", label: "شركة" },
  { email: "info@nour-assoc.org", label: "جمعية" },
  { email: "admin@hamzetwasl.org", label: "إدارة المنصة" },
];

// Google SVG Icon
const GoogleIcon = (props) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" {...props}>
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.16v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.16C1.43 8.55 1 10.22 1 12s.43 3.45 1.16 4.93l3.68-2.84z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.16 7.07l3.68 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

export default function Auth13() {
  const navigate = useNavigate();
  const { db } = useStore();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 8 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const submit = (e) => {
    e.preventDefault();
    const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    // Accounts made through sign-up keep their password; seed accounts accept any 6+ characters
    if (!user || password.length < 6 || (user.password && user.password !== password)) {
      setError("البريد الإلكتروني أو كلمة المرور غير صحيحة. تحقق منهما ثم حاول مرة أخرى");
      return;
    }
    if (user.account_status === "suspended") {
      setError("علّقت إدارة المنصة هذا الحساب بعد بلاغ سلامة، ولا يمكن الدخول به حالياً");
      return;
    }
    sessionStorage.setItem("hw-pending", user.user_id);
    navigate("/verify");
  };

  const pick = (addr) => {
    setEmail(addr);
    setPassword("password123");
    setError("");
  };

  const errorId = error ? "login-error" : undefined;

  return (
    <MotionConfig>
    <div className="flex min-h-screen w-full flex-col bg-white font-sans text-[#172B2C] antialiased selection:bg-primary/15 selection:text-primary lg:flex-row">
      {/* Image Panel */}
      <div className="relative hidden w-full flex-col p-4 lg:flex lg:min-h-screen lg:w-1/2">
        <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-warm">
          <img
            src="https://assets.watermelon.sh/auth-13.avif"
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          {/* Logo overlay */}
          <div className="absolute top-8 start-8 flex items-center gap-2.5 rounded-2xl bg-white/95 px-4 py-2.5">
            <img src={`${import.meta.env.BASE_URL}logo-icon.png`} alt="" aria-hidden="true" className="h-8 w-auto object-contain" />
            <span className="text-[18px] font-semibold text-[#174B4E]">همزة وصل</span>
          </div>
        </div>
      </div>

      {/* Small screens: the photo panel is hidden, so the logo sits above the form */}
      <header className="flex items-center border-b border-[#172B2C]/10 px-4 py-3 sm:px-8 lg:hidden">
        <Logo />
      </header>

      {/* Form Panel */}
      <div className="flex w-full flex-col items-center justify-center px-4 pb-28 pt-10 sm:px-12 sm:py-12 lg:w-1/2">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full max-w-[420px]"
        >
          {/* Title */}
          <motion.div variants={itemVariants} className="mb-8">
            <h1 className="text-[32px] font-semibold leading-[1.25] text-[#172B2C] sm:text-[40px]">
              الدخول إلى همزة وصل
            </h1>
            <p className="mt-3 text-[16px] leading-[1.7] text-[#595959] text-balance">
              الوظائف المهيأة والمتطوعون الموثقون في حساب واحد
            </p>
          </motion.div>

          <form className="flex flex-col gap-5" onSubmit={submit} noValidate>
            {/* Email */}
            <motion.div variants={itemVariants} className="flex flex-col gap-2">
              <label htmlFor="email" className="text-[15px] font-medium text-[#172B2C]">
                البريد الإلكتروني
              </label>
              <input
                id="email"
                type="email"
                dir="ltr"
                autoComplete="email"
                value={email}
                placeholder="name@example.com"
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                aria-invalid={!!error}
                aria-describedby={errorId}
                className={inputClass}
              />
            </motion.div>

            {/* Password */}
            <motion.div variants={itemVariants} className="flex flex-col gap-2">
              <label htmlFor="password" className="text-[15px] font-medium text-[#172B2C]">
                كلمة المرور
              </label>
              <div className="relative">
                {/* The field is LTR, so ps-* is its left padding, where the toggle sits */}
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  dir="ltr"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  aria-invalid={!!error}
                  aria-describedby={errorId}
                  className={cn(inputClass, "ps-24")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-pressed={showPassword}
                  aria-controls="password"
                  className="absolute inset-y-1 end-1 flex min-w-20 items-center justify-center gap-1.5 rounded-md px-2.5 text-[14px] font-medium text-[#174B4E] transition-colors hover:bg-[#E3EFEF]/70 focus-visible:ring-3 focus-visible:ring-[#174B4E]/25"
                >
                  {showPassword ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                  {showPassword ? "إخفاء" : "إظهار"}
                </button>
              </div>
            </motion.div>

            {error && <Alert tone="error"><span id="login-error">{error}</span></Alert>}

            {/* Checkbox & Forgot Password */}
            <motion.div variants={itemVariants} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <Checkbox id="remember" checked={remember} onChange={setRemember} label="إبقائي مسجلاً" className="min-h-10 items-center py-2 text-[15px]" />
              <a href="#" className="inline-flex min-h-10 items-center text-[15px] font-medium text-[#174B4E] underline decoration-[#174B4E]/40 underline-offset-4 transition-colors hover:text-[#237272]">
                نسيت كلمة المرور؟
              </a>
            </motion.div>

            {/* Sign in Button */}
            <motion.div variants={itemVariants}>
              <button
                type="submit"
                className="h-12 w-full rounded-lg bg-[#174B4E] text-[16px] font-medium text-white transition-colors hover:bg-[#237272] active:bg-[#103537] focus-visible:ring-3 focus-visible:ring-[#174B4E]/30 focus-visible:ring-offset-2"
              >
                تسجيل الدخول
              </button>
            </motion.div>
          </form>

          {/* Google Button */}
          <motion.div variants={itemVariants} className="mt-3">
            <button
              type="button"
              onClick={() => {
                const user = db.users[0];
                sessionStorage.setItem("hw-pending", user.user_id);
                navigate("/verify");
              }}
              className="flex h-12 w-full items-center justify-center gap-2.5 rounded-lg border border-[#172B2C]/20 bg-white text-[15px] font-medium text-[#172B2C] transition-colors hover:border-[#172B2C]/35 hover:bg-[#FAF6F2] focus-visible:ring-3 focus-visible:ring-[#174B4E]/25"
            >
              <GoogleIcon className="size-[18px]" aria-hidden="true" />
              المتابعة باستخدام Google
            </button>
          </motion.div>

          {/* Quick Demo Accounts */}
          <motion.section variants={itemVariants} aria-labelledby="demo-title" className="mt-8 border-t border-[#172B2C]/10 pt-6">
            <h2 id="demo-title" className="text-[15px] font-semibold text-[#172B2C]">حسابات تجريبية</h2>
            <p className="mt-1 text-[14px] leading-[1.6] text-[#595959]">اختر دوراً لملء البريد وكلمة المرور، ثم اضغط «تسجيل الدخول».</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((a) => {
                const on = email.trim().toLowerCase() === a.email;
                return (
                  <button
                    key={a.email}
                    type="button"
                    aria-pressed={on}
                    onClick={() => pick(a.email)}
                    className={cn(
                      "min-h-10 rounded-lg border px-3.5 text-[14px] font-medium transition-colors focus-visible:ring-3 focus-visible:ring-[#174B4E]/25",
                      on
                        ? "border-[#174B4E] bg-[#E3EFEF] text-[#174B4E]"
                        : "border-[#172B2C]/16 bg-white text-[#172B2C] hover:border-[#174B4E]/50 hover:text-[#174B4E]",
                    )}
                  >
                    {a.label}
                  </button>
                );
              })}
            </div>
          </motion.section>

          {/* Footer */}
          <motion.p variants={itemVariants} className="mt-8 text-[15px] text-[#595959]">
            ليس لديك حساب بعد؟{" "}
            <Link to="/register" className="font-semibold text-[#174B4E] underline decoration-[#174B4E]/40 underline-offset-4 transition-colors hover:text-[#237272]">
              إنشاء حساب
            </Link>
          </motion.p>
        </motion.div>
      </div>
    </div>
    </MotionConfig>
  );
}