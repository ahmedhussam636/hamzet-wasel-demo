"use client";

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import { useStore } from "@/lib/store";
import { Alert, Checkbox } from "@/components/kit";

const DEMO_ACCOUNTS = [
  { email: "sara@hamzetwasl.org", label: "باحثة عن عمل" },
  { email: "omar@hamzetwasl.org", label: "متطوع" },
  { email: "hr@nouran.tech", label: "شركة" },
  { email: "info@nour-assoc.org", label: "جمعية" },
  { email: "admin@hamzetwasl.org", label: "أدمن" },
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
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 24,
      },
    },
  };

  const submit = (e) => {
    e.preventDefault();
    const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || password.length < 6) {
      setError("البريد الإلكتروني أو كلمة المرور غير صحيحة");
      return;
    }
    if (user.account_status === "suspended") {
      setError("تم تعليق هذا الحساب من قِبل الإدارة بسبب بلاغ سلامة");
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

  return (
    <div className="flex min-h-screen w-full flex-col bg-white font-sans text-foreground antialiased selection:bg-primary/15 selection:text-primary lg:flex-row">
      {/* Image Panel */}
      <div className="relative hidden w-full flex-col p-4 lg:flex lg:min-h-screen lg:w-1/2">
        <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-warm shadow-xl">
          <img
            src="https://assets.watermelon.sh/auth-13.avif"
            alt="خلفية همزة وصل"
            className="absolute inset-0 h-full w-full object-cover"
          />
          {/* Logo overlay */}
          <div className="absolute top-8 start-8 flex items-center gap-2.5 rounded-2xl bg-white/95 px-4 py-2.5 shadow-sm">
            <img src={`${import.meta.env.BASE_URL}logo-icon.png`} alt="همزة وصل" className="h-8 w-auto object-contain" />
            <span className="text-[18px] font-semibold text-[#174B4E]">همزة وصل</span>
          </div>
        </div>
      </div>

      {/* Form Panel */}
      <div className="flex w-full flex-col items-center justify-center p-6 sm:p-12 lg:w-1/2">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full max-w-[400px]"
        >
          {/* Title */}
          <motion.div variants={itemVariants} className="mb-10">
            <h1 className="mb-4 text-[40px] font-semibold leading-[1.2] text-foreground">
              أهلاً بعودتك
            </h1>
            <p className="text-[15px] text-muted-foreground text-balance">
              سجّل الدخول للوصول إلى لوحة همزة وصل
            </p>
          </motion.div>

          <form className="flex flex-col gap-5" onSubmit={submit} noValidate>
            {/* Email */}
            <motion.div variants={itemVariants} className="flex flex-col gap-2">
              <label htmlFor="email" className="text-[14px] font-medium text-foreground">
                البريد الإلكتروني أو اسم المستخدم
              </label>
              <input
                id="email"
                type="email"
                dir="ltr"
                value={email}
                placeholder="مثال: sara@hamzetwasl.org"
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                aria-invalid={!!error}
                className="w-full rounded-md border border-line bg-white px-4 py-3 text-end text-[14px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
              />
            </motion.div>

            {/* Password */}
            <motion.div variants={itemVariants} className="flex flex-col gap-2">
              <label htmlFor="password" className="text-[14px] font-medium text-foreground">
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  dir="ltr"
                  value={password}
                  placeholder="مثال: ••••••••"
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  aria-invalid={!!error}
                  className="w-full rounded-md border border-line bg-white px-4 py-3 pl-10 text-end text-[14px] font-mono text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <HugeiconsIcon icon={showPassword ? ViewIcon : ViewOffIcon} className="size-5" />
                </button>
              </div>
            </motion.div>

            {error && <Alert tone="error">{error}</Alert>}

            {/* Checkbox & Forgot Password */}
            <motion.div variants={itemVariants} className="mt-1 flex items-center justify-between">
              <Checkbox id="remember" checked={remember} onChange={setRemember} label="إبقائي مسجلاً" />
              <a href="#" className="text-[14px] font-medium text-[#174B4E] underline decoration-[#174B4E]/40 underline-offset-4 transition-colors hover:text-[#237272]">
                نسيت كلمة المرور؟
              </a>
            </motion.div>

            {/* Sign in Button */}
            <motion.div variants={itemVariants} className="mt-2">
              <button
                type="submit"
                className="w-full rounded-md bg-primary py-3 text-[14px] font-medium text-white transition-transform active:scale-[0.98] hover:bg-primary/90"
              >
                تسجيل الدخول
              </button>
            </motion.div>
          </form>

          {/* Google Button */}
          <motion.div variants={itemVariants} className="mt-4">
            <button
              type="button"
              onClick={() => {
                const user = db.users[0];
                sessionStorage.setItem("hw-pending", user.user_id);
                navigate("/verify");
              }}
              className="flex w-full items-center justify-center gap-2.5 rounded-md border border-line bg-white py-3 text-[14px] font-medium text-foreground transition-transform active:scale-[0.98] hover:bg-warm"
            >
              <GoogleIcon className="size-[18px]" />
              المتابعة باستخدام Google
            </button>
          </motion.div>

          {/* Quick Demo Accounts */}
          <motion.div variants={itemVariants} className="mt-6 rounded-xl border border-[#172B2C]/14 bg-[#F5E8DF4D] p-3.5">
            <p className="mb-2 text-[13px] text-[#595959]">حسابات تجريبية سريعة:</p>
            <div className="flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((a) => (
                <button
                  key={a.email}
                  type="button"
                  onClick={() => pick(a.email)}
                  className="rounded-lg border border-[#172B2C]/16 bg-white px-2.5 py-1 text-[13px] font-medium text-[#172B2C] transition-colors hover:border-[#174B4E]/50 hover:text-[#174B4E]"
                >
                  {a.label}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Footer */}
          <motion.div variants={itemVariants} className="mt-8 text-center text-[14px] text-muted-foreground">
            ليس لديك حساب بعد؟{" "}
            <Link to="/register" className="font-semibold text-primary underline decoration-primary/50 underline-offset-4 transition-colors hover:text-primary/80">
              إنشاء حساب
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
