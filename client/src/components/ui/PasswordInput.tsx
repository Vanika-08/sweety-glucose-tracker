import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { ComponentProps } from "react";

import Input from "./Input";

interface PasswordInputProps extends ComponentProps<"input"> {
  label: string;
  error?: string;
}

export default function PasswordInput(
  props: PasswordInputProps
) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative">
      <Input
        {...props}
        type={showPassword ? "text" : "password"}
        className="pr-12"
      />

      <button
        type="button"
        onClick={() => setShowPassword((prev) => !prev)}
        aria-label={
          showPassword ? "Hide password" : "Show password"
        }
        className="absolute right-4 top-9 text-slate-400
          hover:text-slate-700"
      >
        {showPassword ? (
          <EyeOff size={18} />
        ) : (
          <Eye size={18} />
        )}
      </button>
    </div>
  );
}